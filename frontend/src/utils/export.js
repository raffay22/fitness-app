const downloadBlob = (filename, content, type) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

const escapeCsv = (value) => {
  const text = String(value ?? '');
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

export const exportProgressCsv = (entries) => {
  const header = [
    'date',
    'weight',
    'chest',
    'waist',
    'hips',
    'arms',
    'thighs',
  ];
  const rows = entries.map((entry) => {
    const m = entry.bodyMeasurements || {};
    return [
      entry.date,
      entry.weight,
      m.chest ?? '',
      m.waist ?? '',
      m.hips ?? '',
      m.arms ?? '',
      m.thighs ?? '',
    ]
      .map(escapeCsv)
      .join(',');
  });

  downloadBlob(
    `fittrack-progress-${new Date().toISOString().slice(0, 10)}.csv`,
    [header.join(','), ...rows].join('\n'),
    'text/csv;charset=utf-8'
  );
};

export const exportSummaryReport = ({ user, workouts, meals, progress }) => {
  const lines = [
    'FitTrack Summary Report',
    `Generated: ${new Date().toLocaleString()}`,
    `User: ${user?.username || 'Athlete'} (${user?.email || 'n/a'})`,
    '',
    `Workouts logged: ${workouts.length}`,
    `Meals logged: ${meals.length}`,
    `Progress entries: ${progress.length}`,
    '',
    'Recent workouts:',
    ...workouts.slice(0, 5).map(
      (w) =>
        `- ${w.title} (${w.category}) on ${new Date(w.date).toLocaleDateString()} · ${w.exercises?.length || 0} exercises`
    ),
    '',
    'Latest weight entries:',
    ...progress
      .slice(-5)
      .map(
        (p) =>
          `- ${new Date(p.date).toLocaleDateString()}: ${p.weight} lb`
      ),
  ];

  downloadBlob(
    `fittrack-report-${new Date().toISOString().slice(0, 10)}.txt`,
    lines.join('\n'),
    'text/plain;charset=utf-8'
  );
};
