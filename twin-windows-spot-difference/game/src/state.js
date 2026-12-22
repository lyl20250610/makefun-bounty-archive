// state.js — the pure rules of Twin Windows: rounds, clicks, hints, scoring.
// No DOM, no canvas: main.js renders what this module decides, and the
// node --test suite exercises these functions directly.

export const SCORE = {
  find: 100,        // base points for spotting a difference
  comboStep: 25,    // extra points per link in the current combo chain
  missPenalty: 30,  // points lost for clicking plain scenery
  missSeconds: 5,   // seconds shaved off the clock for a miss
  hintCost: 50,     // points a hint costs
  timeBonus: 4,     // points per whole second left when the round is won
};

export const HINTS_PER_ROUND = 3;

// A round is one scene: a list of differences (each {id, x, y, r, label}
// in panel coordinates) and a countdown. `found` holds the ids spotted.
export function createRound(level) {
  return {
    levelId: level.id,
    diffs: level.diffs,
    total: level.diffs.length,
    found: new Set(),
    score: 0,
    combo: 0,
    bestCombo: 0,
    misses: 0,
    hintsLeft: HINTS_PER_ROUND,
    hintsUsed: 0,
    timeLeft: level.timeLimit,
    timeLimit: level.timeLimit,
    status: 'playing', // 'playing' | 'won' | 'lost'
    lastEvent: null,
  };
}

export function remaining(round) {
  return round.total - round.found.size;
}

// Does difference d cover panel point (x, y)? Most differences are a
// circle of radius r; wide or tall ones (an awning, a train stripe, a
// climbing vine) also carry w/h, and then the whole rectangle counts,
// so clicking the far end of a changed stripe is never a miss.
export function contains(d, x, y) {
  if (Math.hypot(d.x - x, d.y - y) <= d.r) return true;
  if (d.w && d.h) {
    return Math.abs(x - d.x) <= d.w / 2 && Math.abs(y - d.y) <= d.h / 2;
  }
  return false;
}

// Which unfound difference (if any) covers panel point (x, y)?
// When areas overlap the nearest centre wins, so a click is never
// stolen by a big neighbour.
export function diffAt(round, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of round.diffs) {
    if (round.found.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (contains(d, x, y) && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

// True when the point lands on a difference that was already found:
// re-clicking a gold ring is free, never a miss.
export function onFound(round, x, y) {
  return round.diffs.some((d) => round.found.has(d.id) && contains(d, x, y));
}

// Apply a click at panel coordinates. Returns an event describing what
// happened so the renderer can play the right sound and animation.
export function applyClick(round, x, y) {
  if (round.status !== 'playing') return { type: 'over' };
  const hit = diffAt(round, x, y);
  if (hit) {
    round.found.add(hit.id);
    round.combo += 1;
    round.bestCombo = Math.max(round.bestCombo, round.combo);
    const gained = SCORE.find + SCORE.comboStep * (round.combo - 1);
    round.score += gained;
    const event = { type: 'found', diff: hit, gained, combo: round.combo };
    if (remaining(round) === 0) {
      round.status = 'won';
      const bonus = Math.floor(round.timeLeft) * SCORE.timeBonus;
      round.score += bonus;
      event.type = 'won';
      event.timeBonus = bonus;
    }
    round.lastEvent = event;
    return event;
  }
  if (onFound(round, x, y)) return { type: 'already' };
  round.combo = 0;
  round.misses += 1;
  round.score = Math.max(0, round.score - SCORE.missPenalty);
  round.timeLeft = Math.max(0, round.timeLeft - SCORE.missSeconds);
  const event = { type: 'miss', x, y };
  if (round.timeLeft <= 0) {
    round.status = 'lost';
    event.type = 'lost';
  }
  round.lastEvent = event;
  return event;
}

// Spend a hint: returns the unfound difference nearest the panel centre
// (a gentle nudge, not always the same corner), or null when hints are
// gone or the round is over. The combo chain survives a hint.
export function useHint(round) {
  if (round.status !== 'playing' || round.hintsLeft <= 0) return null;
  const open = round.diffs.filter((d) => !round.found.has(d.id));
  if (open.length === 0) return null;
  round.hintsLeft -= 1;
  round.hintsUsed += 1;
  round.score = Math.max(0, round.score - SCORE.hintCost);
  const cx = 280;
  const cy = 210;
  open.sort(
    (a, b) =>
      Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy),
  );
  return open[0];
}

// Advance the countdown by dt seconds. Returns 'lost' on the tick the
// clock runs out, otherwise null.
export function tick(round, dt) {
  if (round.status !== 'playing') return null;
  round.timeLeft -= dt;
  if (round.timeLeft <= 0) {
    round.timeLeft = 0;
    round.status = 'lost';
    return 'lost';
  }
  return null;
}

// 1–3 stars for a won round: speed and accuracy both count, hints and
// misses pull the other way. A lost round earns none.
export function stars(round) {
  if (round.status !== 'won') return 0;
  const timeShare = round.timeLeft / round.timeLimit;
  let score = 1;
  if (timeShare > 0.25 && round.misses <= 3) score = 2;
  if (timeShare > 0.45 && round.misses <= 1 && round.hintsUsed === 0) {
    score = 3;
  }
  return score;
}

// Progress persistence shape: { unlocked: highest level index open,
// stars: {levelId: bestStars}, best: {levelId: bestScore} }.
export function emptyProgress() {
  return { unlocked: 0, stars: {}, best: {} };
}

export function recordWin(progress, levelIndex, levelId, round) {
  const earned = stars(round);
  progress.stars[levelId] = Math.max(progress.stars[levelId] ?? 0, earned);
  progress.best[levelId] = Math.max(progress.best[levelId] ?? 0, round.score);
  progress.unlocked = Math.max(progress.unlocked, levelIndex + 1);
  return progress;
}
