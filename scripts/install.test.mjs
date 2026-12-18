import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACTION_COPY,
  LOADING_FRAMES,
  createLoadingIndicator,
  formatLoadingLine,
  formatOscProgress,
  getActionCopy,
  reducePromptState,
} from './install.mjs';

const CHOICES = [
  { id: 'antigravity', label: 'Google Antigravity' },
  { id: 'opencode', label: 'OpenCode' },
  { id: 'cursor', label: 'Cursor' },
];

const initialState = () => ({ cursor: 0, selected: new Set(), status: 'active' });

test('space selects an unselected option and deselects a selected option', () => {
  let state = initialState();

  state = reducePromptState(state, { name: 'space' }, CHOICES);
  assert.deepEqual([...state.selected], ['antigravity']);

  state = reducePromptState(state, { name: 'down' }, CHOICES);
  state = reducePromptState(state, { name: 'space' }, CHOICES);
  assert.deepEqual([...state.selected], ['antigravity', 'opencode']);

  state = reducePromptState(state, { name: 'up' }, CHOICES);
  state = reducePromptState(state, { name: 'space' }, CHOICES);
  assert.deepEqual([...state.selected], ['opencode']);
});

test('up/down and j/k wrap around choice boundaries', () => {
  let state = initialState();

  state = reducePromptState(state, { name: 'up' }, CHOICES);
  assert.equal(state.cursor, 2);

  state = reducePromptState(state, { name: 'down' }, CHOICES);
  assert.equal(state.cursor, 0);

  state = reducePromptState(state, { name: 'k' }, CHOICES);
  assert.equal(state.cursor, 2);

  state = reducePromptState(state, { name: 'j' }, CHOICES);
  assert.equal(state.cursor, 0);
});

test('a toggles all options on and off', () => {
  let state = initialState();

  state = reducePromptState(state, { name: 'a' }, CHOICES);
  assert.deepEqual([...state.selected], ['antigravity', 'opencode', 'cursor']);

  state = reducePromptState(state, { name: 'a' }, CHOICES);
  assert.deepEqual([...state.selected], []);

  state = reducePromptState(state, { name: 'space' }, CHOICES);
  state = reducePromptState(state, { name: 'a' }, CHOICES);
  assert.deepEqual([...state.selected], ['antigravity', 'opencode', 'cursor']);
});

test('enter confirms and escape/q/ctrl+c cancel', () => {
  const confirmed = reducePromptState(
    { cursor: 0, selected: new Set(['cursor']), status: 'active' },
    { name: 'return' },
    CHOICES
  );
  assert.equal(confirmed.status, 'confirmed');
  assert.deepEqual([...confirmed.selected], ['cursor']);

  for (const key of [{ name: 'escape' }, { name: 'q' }, { name: 'c', ctrl: true }]) {
    const cancelled = reducePromptState(initialState(), key, CHOICES);
    assert.equal(cancelled.status, 'cancelled');
  }
});

test('LOADING_FRAMES defines 10 braille spinner frames', () => {
  assert.deepEqual(LOADING_FRAMES, ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']);
});

test('formatLoadingLine formats frame, message, and optional detail', () => {
  const plainStyle = { cyan: (s) => `[c:${s}]`, dim: (s) => `[d:${s}]` };

  assert.equal(
    formatLoadingLine(0, 'Building target bundles...', plainStyle),
    '  [c:⠋] Building target bundles...'
  );
  assert.equal(
    formatLoadingLine(10, 'Installing cursor...', plainStyle, '1/3'),
    '  [c:⠋] Installing cursor... [d:1/3]'
  );
  assert.equal(
    formatLoadingLine(2, 'Working...', plainStyle, ''),
    '  [c:⠹] Working...'
  );
});

test('formatOscProgress formats OSC 9;4 sequences and clamps percentages', () => {
  assert.equal(formatOscProgress('indeterminate'), '\x1b]9;4;3;0\x07');
  assert.equal(formatOscProgress('progress', 42), '\x1b]9;4;1;42\x07');
  assert.equal(formatOscProgress('progress', -10), '\x1b]9;4;1;0\x07');
  assert.equal(formatOscProgress('progress', 150), '\x1b]9;4;1;100\x07');
  assert.equal(formatOscProgress('clear'), '\x1b]9;4;0;0\x07');
});

test('createLoadingIndicator is a safe no-op for non-TTY streams except log', () => {
  const chunks = [];
  const stream = {
    isTTY: false,
    write(chunk) {
      chunks.push(chunk);
    },
  };

  const indicator = createLoadingIndicator({ stream, useColor: true });
  indicator.start('Building...', '2 targets');
  indicator.update('Installing...', '1/2', 50);
  indicator.log('[antigravity] Installed -> ok');
  indicator.stop();

  assert.deepEqual(chunks, ['[antigravity] Installed -> ok\n']);
});

test('createLoadingIndicator animates, logs cleanly, and restores TTY state on stop', async () => {
  const chunks = [];
  const stream = {
    isTTY: true,
    write(chunk) {
      chunks.push(chunk);
    },
  };

  const indicator = createLoadingIndicator({ stream, useColor: false, intervalMs: 15 });
  indicator.start('Building...', '2 targets');

  assert.equal(chunks[0], '\x1b[?25l');
  assert.equal(chunks[1], '\x1b]9;4;3;0\x07');
  assert.equal(chunks[2], '\r\x1b[2K  ⠋ Building... 2 targets');

  await new Promise((resolve) => setTimeout(resolve, 40));
  const animated = chunks.slice(3).join('');
  assert.match(animated, /\r\x1b\[2K  [⠙⠹⠸⠼]/);

  chunks.length = 0;
  indicator.update('Installing antigravity...', '1/2', 50);
  assert.deepEqual(chunks, [
    '\x1b]9;4;1;50\x07',
    '\r\x1b[2K  ' + LOADING_FRAMES.find((f) => chunks[1].includes(f)) + ' Installing antigravity... 1/2',
  ]);

  chunks.length = 0;
  indicator.log('[antigravity] Installed -> done');
  assert.equal(chunks[0], '\r\x1b[2K[antigravity] Installed -> done\n');
  assert.match(chunks[1], /^\r\x1b\[2K  . Installing antigravity\.\.\. 1\/2$/);

  chunks.length = 0;
  indicator.stop();
  indicator.stop();
  assert.deepEqual(chunks, ['\r\x1b[2K', '\x1b]9;4;0;0\x07', '\x1b[?25h']);
});

test('getActionCopy returns distinct prompt, preparing, progress, and done text per action', () => {
  const actions = ['install', 'update', 'uninstall'];
  const copies = actions.map((action) => getActionCopy(action));

  assert.equal(new Set(copies.map((c) => c.prompt)).size, 3);
  assert.equal(new Set(copies.map((c) => c.preparing)).size, 3);
  assert.equal(new Set(copies.map((c) => c.progress)).size, 3);
  assert.equal(new Set(copies.map((c) => c.done)).size, 3);

  assert.equal(ACTION_COPY.update.preparing, 'Preparing update bundles...');
  assert.equal(ACTION_COPY.update.progress, 'Updating');
  assert.equal(ACTION_COPY.update.done, 'Updated');
  assert.equal(ACTION_COPY.uninstall.preparing, 'Preparing uninstall manifest...');
  assert.equal(ACTION_COPY.uninstall.progress, 'Uninstalling');
  assert.equal(ACTION_COPY.uninstall.done, 'Uninstalled');
});
