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

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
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
    `pulsefit-progress-${new Date().toISOString().slice(0, 10)}.csv`,
    [header.join(','), ...rows].join('\n'),
    'text/csv;charset=utf-8'
  );
};

const buildReportHtml = ({ user, workouts, meals, progress }) => {
  const generatedAt = new Date().toLocaleString();
  const athlete = escapeHtml(user?.username || 'Athlete');
  const email = escapeHtml(user?.email || 'n/a');

  const sortedProgress = [...progress].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );
  const latestWeight = sortedProgress.at(-1)?.weight;
  const firstWeight = sortedProgress[0]?.weight;
  const weightDelta =
    latestWeight != null && firstWeight != null
      ? Number(latestWeight) - Number(firstWeight)
      : null;

  const calorieTotal = meals.reduce(
    (sum, meal) => sum + (Number(meal.calories) || 0),
    0
  );
  const proteinTotal = meals.reduce(
    (sum, meal) => sum + (Number(meal.macros?.protein) || 0),
    0
  );

  const recentWorkouts = [...workouts]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 8);

  const progressRows = [...sortedProgress]
    .reverse()
    .slice(0, 10)
    .map((entry) => {
      const m = entry.bodyMeasurements || {};
      return `
        <tr>
          <td>${escapeHtml(formatDate(entry.date))}</td>
          <td><strong>${escapeHtml(entry.weight)}</strong> lb</td>
          <td>${escapeHtml(m.chest ?? '—')}</td>
          <td>${escapeHtml(m.waist ?? '—')}</td>
          <td>${escapeHtml(m.hips ?? '—')}</td>
          <td>${escapeHtml(m.arms ?? '—')}</td>
          <td>${escapeHtml(m.thighs ?? '—')}</td>
        </tr>
      `;
    })
    .join('');

  const workoutCards = recentWorkouts
    .map((workout) => {
      const exercises = (workout.exercises || [])
        .slice(0, 4)
        .map(
          (ex) =>
            `<li>${escapeHtml(ex.name)} · ${escapeHtml(ex.sets)}×${escapeHtml(ex.reps)}${
              ex.weight ? ` @ ${escapeHtml(ex.weight)}` : ''
            }</li>`
        )
        .join('');

      return `
        <article class="session">
          <div class="session-top">
            <div>
              <h3>${escapeHtml(workout.title)}</h3>
              <p>${escapeHtml(formatDate(workout.date))} · ${escapeHtml(
                workout.category
              )}</p>
            </div>
            <span class="pill ${
              workout.category === 'Strength' ? 'pill-orange' : 'pill-lime'
            }">${escapeHtml(workout.category)}</span>
          </div>
          <ul>${exercises || '<li>No exercises listed</li>'}</ul>
        </article>
      `;
    })
    .join('');

  const deltaLabel =
    weightDelta == null
      ? '—'
      : `${weightDelta > 0 ? '+' : ''}${weightDelta.toFixed(1)} lb`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PulseFit Progress Report · ${athlete}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Syne:wght@700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #07080c;
      --panel: #12151d;
      --line: rgba(255,255,255,0.1);
      --text: #f7f8fb;
      --muted: #9aa3b5;
      --orange: #ff6a1a;
      --lime: #b8f34d;
      --cyan: #39d6ff;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Outfit, system-ui, sans-serif;
      color: var(--text);
      background:
        radial-gradient(circle at 12% 10%, rgba(255,106,26,0.22), transparent 28%),
        radial-gradient(circle at 88% 0%, rgba(184,243,77,0.12), transparent 24%),
        var(--bg);
      padding: 32px 18px 48px;
    }
    .sheet {
      width: min(980px, 100%);
      margin: 0 auto;
      background: rgba(18,21,29,0.92);
      border: 1px solid var(--line);
      border-radius: 28px;
      overflow: hidden;
      box-shadow: 0 30px 80px rgba(0,0,0,0.45);
    }
    .hero {
      padding: 36px 36px 28px;
      background:
        linear-gradient(135deg, rgba(255,106,26,0.28), rgba(7,8,12,0.2) 45%, rgba(184,243,77,0.16));
      border-bottom: 1px solid var(--line);
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 18px;
    }
    .mark {
      width: 42px;
      height: 42px;
      border-radius: 14px;
      display: grid;
      place-items: center;
      background: linear-gradient(135deg, var(--orange), #ff9a4d);
      color: #111;
      font-weight: 800;
    }
    .brand strong {
      font-family: Syne, sans-serif;
      font-size: 1.35rem;
      letter-spacing: -0.03em;
    }
    .brand span { color: var(--orange); }
    h1 {
      margin: 0;
      font-family: Syne, sans-serif;
      font-size: clamp(2rem, 4vw, 3rem);
      letter-spacing: -0.04em;
      line-height: 1.05;
    }
    .subtitle {
      margin: 10px 0 0;
      color: var(--muted);
      max-width: 54ch;
    }
    .meta {
      margin-top: 18px;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .chip {
      border: 1px solid var(--line);
      background: rgba(0,0,0,0.28);
      border-radius: 999px;
      padding: 8px 14px;
      font-size: 0.9rem;
      color: #d7dce8;
    }
    .actions {
      margin-top: 18px;
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .btn {
      border: 0;
      border-radius: 14px;
      padding: 12px 16px;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-primary {
      background: linear-gradient(135deg, var(--orange), #ff9a4d);
      color: #111;
    }
    .btn-ghost {
      background: rgba(255,255,255,0.06);
      color: var(--text);
      border: 1px solid var(--line);
    }
    .content { padding: 28px 36px 36px; }
    .stats {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 28px;
    }
    .stat {
      background: #0c0f16;
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 16px;
    }
    .stat p {
      margin: 0;
      color: var(--muted);
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
    }
    .stat strong {
      display: block;
      margin-top: 8px;
      font-size: 1.8rem;
      font-family: Syne, sans-serif;
    }
    .stat.orange strong { color: var(--orange); }
    .stat.lime strong { color: var(--lime); }
    .stat.cyan strong { color: var(--cyan); }
    .section { margin-top: 28px; }
    .section h2 {
      margin: 0 0 14px;
      font-family: Syne, sans-serif;
      font-size: 1.35rem;
      letter-spacing: -0.03em;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      overflow: hidden;
      border-radius: 16px;
      border: 1px solid var(--line);
    }
    th, td {
      padding: 12px 14px;
      text-align: left;
      border-bottom: 1px solid var(--line);
      font-size: 0.95rem;
    }
    th {
      background: rgba(255,106,26,0.12);
      color: #ffd2b3;
      font-weight: 600;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    tr:nth-child(even) td { background: rgba(255,255,255,0.02); }
    .sessions {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }
    .session {
      background: #0c0f16;
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 16px;
    }
    .session-top {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: start;
    }
    .session h3 {
      margin: 0;
      font-size: 1.05rem;
    }
    .session p {
      margin: 4px 0 0;
      color: var(--muted);
      font-size: 0.85rem;
    }
    .session ul {
      margin: 12px 0 0;
      padding-left: 18px;
      color: #d7dce8;
    }
    .pill {
      border-radius: 999px;
      padding: 5px 10px;
      font-size: 0.75rem;
      font-weight: 700;
      white-space: nowrap;
    }
    .pill-orange { background: rgba(255,106,26,0.16); color: #ffb27a; }
    .pill-lime { background: rgba(184,243,77,0.14); color: #c8f77a; }
    .footer {
      margin-top: 30px;
      padding-top: 18px;
      border-top: 1px solid var(--line);
      color: var(--muted);
      font-size: 0.85rem;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    @media (max-width: 800px) {
      .stats, .sessions { grid-template-columns: 1fr 1fr; }
      .content, .hero { padding-left: 20px; padding-right: 20px; }
    }
    @media (max-width: 560px) {
      .stats, .sessions { grid-template-columns: 1fr; }
      table { display: block; overflow-x: auto; }
    }
    @media print {
      body {
        background: white;
        color: #111;
        padding: 0;
      }
      .sheet {
        box-shadow: none;
        border: 0;
        border-radius: 0;
        background: white;
      }
      .actions { display: none; }
      .hero {
        background: linear-gradient(135deg, #ff6a1a, #ff9a4d);
        color: #111;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .subtitle, .chip, .session p, .footer { color: #333; }
      .stat, .session, table, th, td {
        border-color: #ddd;
        background: #fff !important;
        color: #111;
      }
      .stat.orange strong, .brand span { color: #ff6a1a !important; }
      .stat.lime strong { color: #5ea000 !important; }
      .stat.cyan strong { color: #007fa8 !important; }
    }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="hero">
      <div class="brand">
        <div class="mark">PF</div>
        <strong>Pulse<span>Fit</span></strong>
      </div>
      <h1>Athlete Progress Report</h1>
      <p class="subtitle">
        A branded performance summary covering training volume, nutrition intake,
        and body-metric changes for ${athlete}.
      </p>
      <div class="meta">
        <div class="chip">Athlete: ${athlete}</div>
        <div class="chip">Email: ${email}</div>
        <div class="chip">Generated: ${escapeHtml(generatedAt)}</div>
      </div>
      <div class="actions">
        <button class="btn btn-primary" onclick="window.print()">Print / Save as PDF</button>
        <button class="btn btn-ghost" onclick="window.close()">Close</button>
      </div>
    </header>

    <section class="content">
      <div class="stats">
        <div class="stat orange">
          <p>Workouts</p>
          <strong>${workouts.length}</strong>
        </div>
        <div class="stat lime">
          <p>Meals logged</p>
          <strong>${meals.length}</strong>
        </div>
        <div class="stat cyan">
          <p>Latest weight</p>
          <strong>${latestWeight != null ? `${escapeHtml(latestWeight)} lb` : '—'}</strong>
        </div>
        <div class="stat orange">
          <p>Weight change</p>
          <strong>${escapeHtml(deltaLabel)}</strong>
        </div>
      </div>

      <div class="stats">
        <div class="stat lime">
          <p>Total calories</p>
          <strong>${Math.round(calorieTotal)}</strong>
        </div>
        <div class="stat cyan">
          <p>Total protein</p>
          <strong>${Math.round(proteinTotal)} g</strong>
        </div>
        <div class="stat orange">
          <p>Progress checks</p>
          <strong>${progress.length}</strong>
        </div>
        <div class="stat lime">
          <p>Report type</p>
          <strong style="font-size:1.1rem;margin-top:14px;">Performance</strong>
        </div>
      </div>

      <section class="section">
        <h2>Body metrics history</h2>
        ${
          progressRows
            ? `<table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Weight</th>
                    <th>Chest</th>
                    <th>Waist</th>
                    <th>Hips</th>
                    <th>Arms</th>
                    <th>Thighs</th>
                  </tr>
                </thead>
                <tbody>${progressRows}</tbody>
              </table>`
            : `<p style="color:var(--muted)">No progress entries yet.</p>`
        }
      </section>

      <section class="section">
        <h2>Recent training sessions</h2>
        ${
          workoutCards
            ? `<div class="sessions">${workoutCards}</div>`
            : `<p style="color:var(--muted)">No workouts logged yet.</p>`
        }
      </section>

      <footer class="footer">
        <span>PulseFit · Train loud. Track clean.</span>
        <span>Confidential athlete report</span>
      </footer>
    </section>
  </main>
</body>
</html>`;
};

/**
 * Open a branded HTML progress report in a new tab (Print / Save as PDF).
 * Also downloads an .html copy for sharing.
 */
export const exportSummaryReport = ({ user, workouts, meals, progress }) => {
  const html = buildReportHtml({ user, workouts, meals, progress });
  const filename = `pulsefit-report-${new Date().toISOString().slice(0, 10)}.html`;

  downloadBlob(filename, html, 'text/html;charset=utf-8');

  const reportWindow = window.open('', '_blank');
  if (reportWindow) {
    reportWindow.document.open();
    reportWindow.document.write(html);
    reportWindow.document.close();
    reportWindow.focus();
  }
};
