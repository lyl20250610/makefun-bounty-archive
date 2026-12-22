// Rules tests for Twin Windows: run with `node --test tests/`.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { LEVELS, PANEL_W, PANEL_H } from '../game/src/scenes.js';
import {
  createRound, applyClick, useHint, tick, remaining, stars,
  emptyProgress, recordWin, SCORE,
} from '../game/src/state.js';

test('six scenes, 8-10 differences each, all inside the panel', () => {
  assert.equal(LEVELS.length, 6);
  for (const level of LEVELS) {
    assert.ok(level.diffs.length >= 8 && level.diffs.length <= 10,
      `${level.id} has ${level.diffs.length} diffs`);
    const ids = new Set(level.diffs.map((d) => d.id));
    assert.equal(ids.size, level.diffs.length, `${level.id} duplicate ids`);
    for (const d of level.diffs) {
      assert.ok(d.x >= 0 && d.x <= PANEL_W, `${level.id}/${d.id} x`);
      assert.ok(d.y >= 0 && d.y <= PANEL_H, `${level.id}/${d.id} y`);
      assert.ok(d.r >= 20 && d.r <= 60, `${level.id}/${d.id} r`);
      assert.ok(d.label.length > 5, `${level.id}/${d.id} label`);
    }
    assert.ok(level.timeLimit >= 120, `${level.id} time limit`);
  }
});

test('clicking every difference wins the round with combo scoring', () => {
  const level = LEVELS[0];
  const round = createRound(level);
  let last;
  for (const d of level.diffs) {
    last = applyClick(round, d.x, d.y);
    assert.ok(last.type === 'found' || last.type === 'won');
  }
  assert.equal(round.status, 'won');
  assert.equal(remaining(round), 0);
  const comboScore = level.diffs.reduce(
    (sum, _d, i) => sum + SCORE.find + SCORE.comboStep * i, 0);
  assert.equal(round.score,
    comboScore + Math.floor(round.timeLeft) * SCORE.timeBonus);
  assert.equal(round.bestCombo, level.diffs.length);
});

test('a miss costs points, seconds and the combo; re-clicking a ring is free', () => {
  const round = createRound(LEVELS[1]);
  const first = LEVELS[1].diffs[0];
  applyClick(round, first.x, first.y);
  const scoreAfterFind = round.score;
  assert.equal(applyClick(round, first.x, first.y).type, 'already');
  assert.equal(round.score, scoreAfterFind);
  const timeBefore = round.timeLeft;
  const miss = applyClick(round, 4, PANEL_H - 4);
  assert.equal(miss.type, 'miss');
  assert.equal(round.combo, 0);
  assert.equal(round.misses, 1);
  assert.equal(round.timeLeft, timeBefore - SCORE.missSeconds);
  assert.equal(round.score, scoreAfterFind - SCORE.missPenalty);
});

test('hints are limited, cost points and point at an unfound difference', () => {
  const round = createRound(LEVELS[2]);
  round.score = 500;
  const hint = useHint(round);
  assert.ok(hint && !round.found.has(hint.id));
  assert.equal(round.score, 500 - SCORE.hintCost);
  useHint(round);
  useHint(round);
  assert.equal(useHint(round), null);
  assert.equal(round.hintsLeft, 0);
});

test('the clock running out loses the round', () => {
  const round = createRound(LEVELS[0]);
  assert.equal(tick(round, 10), null);
  assert.equal(tick(round, round.timeLeft + 1), 'lost');
  assert.equal(round.status, 'lost');
  assert.equal(applyClick(round, 100, 100).type, 'over');
  assert.equal(stars(round), 0);
});

test('a miss that empties the clock also loses', () => {
  const round = createRound(LEVELS[0]);
  round.timeLeft = 3;
  const event = applyClick(round, 4, 4);
  assert.equal(event.type, 'lost');
  assert.equal(round.status, 'lost');
});

test('stars reward speed and accuracy', () => {
  const level = LEVELS[0];
  const fast = createRound(level);
  for (const d of level.diffs) applyClick(fast, d.x, d.y);
  assert.equal(stars(fast), 3);

  const slow = createRound(level);
  tick(slow, level.timeLimit * 0.8);
  for (const d of level.diffs) applyClick(slow, d.x, d.y);
  assert.equal(stars(slow), 1);
});

test('wide differences accept clicks along their whole length', () => {
  const round = createRound(LEVELS[4]); // Snowy Station train stripe
  const stripe = LEVELS[4].diffs.find((d) => d.id === 'trainstripe');
  assert.ok(stripe.w > 200);
  // Far right end of the stripe, well outside the centre circle.
  const event = applyClick(round, stripe.x + stripe.w / 2 - 4, stripe.y);
  assert.equal(event.type, 'found');
  assert.equal(event.diff.id, 'trainstripe');
});

test('progress unlocks the next scene and keeps best results', () => {
  const progress = emptyProgress();
  const round = createRound(LEVELS[0]);
  for (const d of LEVELS[0].diffs) applyClick(round, d.x, d.y);
  recordWin(progress, 0, LEVELS[0].id, round);
  assert.equal(progress.unlocked, 1);
  assert.equal(progress.stars[LEVELS[0].id], 3);
  assert.ok(progress.best[LEVELS[0].id] > 0);
});
