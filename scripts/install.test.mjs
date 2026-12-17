import assert from 'node:assert/strict';
import test from 'node:test';
import { reducePromptState } from './install.mjs';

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
