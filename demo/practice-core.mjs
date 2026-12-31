const TASK_IDS = new Set(['orientation', 'search', 'alignment']);
const ALIGNMENT_OFFSETS = [24, 18, 13, 9, 6];

export function createPracticeStats() {
  return {
    total: 0,
    correct: 0,
    byTask: {
      orientation: { total: 0, correct: 0 },
      search: { total: 0, correct: 0 },
      alignment: { total: 0, correct: 0 },
    },
  };
}

export function recordPracticeAnswer(stats, taskId, isCorrect) {
  if (!TASK_IDS.has(taskId)) throw new RangeError(`Unknown practice task: ${taskId}`);
  stats.total += 1;
  stats.byTask[taskId].total += 1;
  if (isCorrect) {
    stats.correct += 1;
    stats.byTask[taskId].correct += 1;
  }
  return stats;
}

export function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function practiceStreak(sessions, now = new Date()) {
  const dates = new Set(sessions.map((session) => session.date).filter(Boolean));
  const today = dateKey(now);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  let cursor = dates.has(today) ? today : (dates.has(dateKey(yesterday)) ? dateKey(yesterday) : null);
  let streak = 0;

  while (cursor && dates.has(cursor)) {
    streak += 1;
    const priorDay = new Date(`${cursor}T12:00:00`);
    priorDay.setDate(priorDay.getDate() - 1);
    cursor = dateKey(priorDay);
  }
  return streak;
}

export function formatDuration(milliseconds) {
  const safeMilliseconds = Number.isFinite(Number(milliseconds)) ? Math.max(0, Number(milliseconds)) : 0;
  const seconds = Math.floor(safeMilliseconds / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function targetProgress(elapsedMs, targetMs) {
  const target = Number(targetMs);
  if (!Number.isFinite(target) || target <= 0) return 0;
  const elapsed = Number.isFinite(Number(elapsedMs)) ? Math.max(0, Number(elapsedMs)) : 0;
  return Math.max(0, Math.min(100, (elapsed / target) * 100));
}

export function searchGridSide(difficulty) {
  const level = Math.max(1, Math.min(5, Math.floor(Number(difficulty) || 1)));
  return 3 + Math.floor((level - 1) / 2);
}

export function alignmentOffset(difficulty) {
  const level = Math.max(1, Math.min(5, Math.floor(Number(difficulty) || 1)));
  return ALIGNMENT_OFFSETS[level - 1];
}

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

export function buildSessionCsv(sessions) {
  const rows = [['date', 'duration_minutes', 'answers', 'correct', 'task_accuracy_percent', 'completed_target']];
  for (const session of sessions) {
    const trials = Number(session.trials) || 0;
    const correct = Number(session.correct) || 0;
    const duration = Number(session.durationMs) || 0;
    rows.push([
      session.date || '',
      Math.max(0, duration / 60000).toFixed(2),
      trials,
      correct,
      trials ? Math.round((correct / trials) * 100) : 0,
      session.completed ? 'yes' : 'no',
    ]);
  }
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}
