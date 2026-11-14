import { useEffect, useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Download, FileText, Trash2 } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Field, { inputClassName } from '../components/Field';
import { fitnessApi, getErrorMessage } from '../api/fitness';
import { useAuth } from '../context/AuthContext';
import { useGsapReveal } from '../hooks/useGsapReveal';
import { formatDisplayDate, todayKey, toDateInputValue } from '../utils/dates';
import { exportProgressCsv, exportSummaryReport } from '../utils/export';

const emptyForm = () => ({
  date: todayKey(),
  weight: '',
  chest: '',
  waist: '',
  hips: '',
  arms: '',
  thighs: '',
});

const PROGRESS_IMG = '/images/hero-progress.jpg';

export default function Progress() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [meals, setMeals] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const rootRef = useGsapReveal([loading, entries.length]);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [progressData, workoutData, mealData] = await Promise.all([
        fitnessApi.getProgress(),
        fitnessApi.getWorkouts(),
        fitnessApi.getNutrition(),
      ]);
      setEntries(progressData);
      setWorkouts(workoutData);
      setMeals(mealData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const weightSeries = useMemo(
    () =>
      entries.map((entry) => ({
        date: toDateInputValue(entry.date),
        label: formatDisplayDate(entry.date),
        weight: Number(entry.weight) || 0,
      })),
    [entries]
  );

  const liftingSeries = useMemo(() => {
    const byDate = {};
    workouts
      .filter((workout) => workout.category === 'Strength')
      .forEach((workout) => {
        const key = toDateInputValue(workout.date);
        const maxWeight = (workout.exercises || []).reduce(
          (max, exercise) => Math.max(max, Number(exercise.weight) || 0),
          0
        );
        byDate[key] = Math.max(byDate[key] || 0, maxWeight);
      });

    return Object.entries(byDate)
      .sort(([a], [b]) => (a > b ? 1 : -1))
      .map(([date, maxLift]) => ({
        date,
        label: formatDisplayDate(date),
        maxLift,
      }));
  }, [workouts]);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.weight === '' || Number(form.weight) < 0) {
      return setError('Weight is required');
    }

    setSaving(true);
    try {
      await fitnessApi.createProgress({
        date: form.date,
        weight: Number(form.weight),
        bodyMeasurements: {
          chest: form.chest === '' ? undefined : Number(form.chest),
          waist: form.waist === '' ? undefined : Number(form.waist),
          hips: form.hips === '' ? undefined : Number(form.hips),
          arms: form.arms === '' ? undefined : Number(form.arms),
          thighs: form.thighs === '' ? undefined : Number(form.thighs),
        },
      });
      setForm(emptyForm());
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const chartTooltip = {
    background: '#141824',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 14,
  };

  return (
    <div ref={rootRef} className="space-y-6">
      <section
        data-animate="hero"
        className="relative overflow-hidden rounded-[2rem] border border-white/10"
      >
        <div
          className="hero-media min-h-[180px]"
          style={{ backgroundImage: `url(${PROGRESS_IMG})` }}
        />
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 p-6 md:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
              Performance lab
            </p>
            <h2 className="display mt-2 text-3xl font-extrabold text-white md:text-4xl">
              Progress Analytics
            </h2>
            <p className="mt-2 text-sm text-zinc-200">
              Watch weight and lifting trends with vivid charts.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              onClick={() => exportProgressCsv(entries)}
              disabled={!entries.length}
            >
              <Download size={16} /> Export CSV
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                exportSummaryReport({
                  user,
                  workouts,
                  meals,
                  progress: entries,
                })
              }
            >
              <FileText size={16} /> Open pro report
            </Button>
          </div>
        </div>
      </section>

      {error && (
        <p className="rounded-2xl border border-orange-400/30 bg-orange-500/10 px-4 py-3 text-sm text-orange-200">
          {error}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card title="Log body metrics" icon={<Activity size={18} />}>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Date" id="progressDate">
                <input
                  id="progressDate"
                  type="date"
                  className={inputClassName}
                  value={form.date}
                  onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                />
              </Field>
              <Field label="Weight" id="weight">
                <input
                  id="weight"
                  type="number"
                  min="0"
                  step="0.1"
                  className={inputClassName}
                  value={form.weight}
                  onChange={(e) => setForm((prev) => ({ ...prev, weight: e.target.value }))}
                  placeholder="lb"
                />
              </Field>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {['chest', 'waist', 'hips', 'arms', 'thighs'].map((field) => (
                <Field key={field} label={field[0].toUpperCase() + field.slice(1)} id={field}>
                  <input
                    id={field}
                    type="number"
                    min="0"
                    step="0.1"
                    className={inputClassName}
                    value={form[field]}
                    onChange={(e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))}
                    placeholder="optional"
                  />
                </Field>
              ))}
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save entry'}
            </Button>
          </form>
        </Card>

        <div className="space-y-6">
          <Card title="Weight over time" icon={<Activity size={18} />}>
            {loading ? (
              <p className="text-sm text-zinc-500">Loading chart…</p>
            ) : weightSeries.length === 0 ? (
              <p className="text-sm text-zinc-500">Log a weight entry to see the chart.</p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightSeries}>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
                    <XAxis dataKey="label" stroke="#9aa3b5" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#9aa3b5" tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={chartTooltip} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="weight"
                      name="Weight"
                      stroke="#ff6a1a"
                      strokeWidth={3}
                      dot={{ fill: '#ff6a1a', r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card title="Max lift progression" icon={<Activity size={18} />}>
            {loading ? (
              <p className="text-sm text-zinc-500">Loading chart…</p>
            ) : liftingSeries.length === 0 ? (
              <p className="text-sm text-zinc-500">
                Strength workouts with weights will appear here.
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liftingSeries}>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
                    <XAxis dataKey="label" stroke="#9aa3b5" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#9aa3b5" tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={chartTooltip} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="maxLift"
                      name="Max lift"
                      stroke="#b8f34d"
                      strokeWidth={3}
                      dot={{ fill: '#b8f34d', r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </div>
      </div>

      <Card title="History" icon={<Activity size={18} />}>
        {loading ? (
          <p className="text-sm text-zinc-500">Loading…</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-zinc-500">No progress entries yet.</p>
        ) : (
          <ul className="space-y-3">
            {[...entries].reverse().map((entry) => (
              <li
                key={entry._id}
                data-animate="item"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-black/25 px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-white">
                    {entry.weight} lb · {formatDisplayDate(entry.date)}
                  </p>
                  <p className="text-xs text-zinc-500">
                    Chest {entry.bodyMeasurements?.chest ?? '—'} · Waist{' '}
                    {entry.bodyMeasurements?.waist ?? '—'} · Hips{' '}
                    {entry.bodyMeasurements?.hips ?? '—'} · Arms{' '}
                    {entry.bodyMeasurements?.arms ?? '—'} · Thighs{' '}
                    {entry.bodyMeasurements?.thighs ?? '—'}
                  </p>
                </div>
                <Button
                  variant="danger"
                  onClick={async () => {
                    try {
                      await fitnessApi.deleteProgress(entry._id);
                      await load();
                    } catch (err) {
                      setError(getErrorMessage(err));
                    }
                  }}
                >
                  <Trash2 size={16} />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
