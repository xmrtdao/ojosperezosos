import test from 'node:test';
import assert from 'node:assert/strict';
import {
  alignmentOffset,
  buildSessionCsv,
  createPracticeStats,
  dateKey,
  formatDuration,
  practiceStreak,
  recordPracticeAnswer,
  searchGridSide,
  targetProgress,
} from '../demo/practice-core.mjs';

test('records correct and incorrect answers in both total and per-activity counts', () => {
  const stats = createPracticeStats();
  recordPracticeAnswer(stats, 'orientation', true);
  recordPracticeAnswer(stats, 'orientation', false);
  recordPracticeAnswer(stats, 'search', true);
  assert.equal(stats.total, 3);
  assert.equal(stats.correct, 2);
  assert.deepEqual(stats.byTask.orientation, { total: 2, correct: 1 });
  assert.deepEqual(stats.byTask.search, { total: 1, correct: 1 });
  assert.deepEqual(stats.byTask.alignment, { total: 0, correct: 0 });
});

test('rejects unknown activity identifiers rather than corrupting practice totals', () => {
  assert.throws(() => recordPracticeAnswer(createPracticeStats(), 'medical-score', true), RangeError);
});

test('formats elapsed time and clamps session progress to its valid range', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(61_999), '01:01');
  assert.equal(formatDuration(-5_000), '00:00');
  assert.equal(targetProgress(0, 60_000), 0);
  assert.equal(targetProgress(30_000, 60_000), 50);
  assert.equal(targetProgress(90_000, 60_000), 100);
  assert.equal(targetProgress(30_000, 0), 0);
});

test('counts unique consecutive local calendar days, allowing a streak to begin yesterday', () => {
  const today = new Date(2026, 0, 3, 12);
  const sessions = [
    { date: '2026-01-03' },
    { date: '2026-01-03' },
    { date: '2026-01-02' },
    { date: '2026-01-01' },
    { date: '2025-12-28' },
  ];
  assert.equal(dateKey(today), '2026-01-03');
  assert.equal(practiceStreak(sessions, today), 3);
  assert.equal(practiceStreak(sessions.slice(2), today), 2);
  assert.equal(practiceStreak([{ date: '2025-12-30' }], today), 0);
});

test('keeps search-grid and alignment difficulty within the supported five levels', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(searchGridSide), [3, 3, 4, 4, 5]);
  assert.deepEqual([1, 2, 3, 4, 5].map(alignmentOffset), [24, 18, 13, 9, 6]);
  assert.equal(searchGridSide(100), 5);
  assert.equal(alignmentOffset(0), 24);
});

test('exports session summaries as escaped CSV with the expected accuracy and completion state', () => {
  const csv = buildSessionCsv([
    { date: '2026-01-01', durationMs: 90_000, trials: 4, correct: 3, completed: true },
    { date: '2026-01-02,"quoted"', durationMs: 0, trials: 0, correct: 0, completed: false },
  ]);
  const lines = csv.split('\r\n');
  assert.equal(lines[0], '"date","duration_minutes","answers","correct","task_accuracy_percent","completed_target"');
  assert.equal(lines[1], '"2026-01-01","1.50","4","3","75","yes"');
  assert.equal(lines[2], '"2026-01-02,""quoted""","0.00","0","0","0","no"');
});
