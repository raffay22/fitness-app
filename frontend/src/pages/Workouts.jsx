import { useEffect, useState } from 'react';
import { Dumbbell, Plus, Trash2 } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Field, { inputClassName } from '../components/Field';
import { fitnessApi, getErrorMessage } from '../api/fitness';
import { useGsapReveal } from '../hooks/useGsapReveal';
import { formatDisplayDate, todayKey, toDateInputValue } from '../utils/dates';

const emptyExercise = () => ({ name: '', sets: 3, reps: 10, weight: 0 });
const emptyForm = () => ({
  title: '',
  category: 'Strength',
  date: todayKey(),
  notes: '',
  exercises: [emptyExercise()],
});

const TRAIN_IMG = '/images/hero-lift.jpg';

export default function Workouts() {
  const [workouts, setWorkouts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const rootRef = useGsapReveal([loading, workouts.length]);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setWorkouts(await fitnessApi.getWorkouts());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const updateExercise = (index, name, value) => {
    setForm((prev) => ({
      ...prev,
      exercises: prev.exercises.map((exercise, i) =>
        i === index
          ? { ...exercise, [name]: name === 'name' ? value : Number(value) || 0 }
          : exercise
      ),
    }));
  };

  const resetForm = () => {
    setForm(emptyForm());
    setEditingId(null);
  };

  const startEdit = (workout) => {
    setEditingId(workout._id);
    setForm({
      title: workout.title || '',
      category: workout.category || 'Strength',
      date: toDateInputValue(workout.date),
      notes: workout.notes || '',
      exercises:
        workout.exercises?.length > 0
          ? workout.exercises.map((ex) => ({
              name: ex.name || '',
              sets: ex.sets ?? 0,
              reps: ex.reps ?? 0,
              weight: ex.weight ?? 0,
            }))
          : [emptyExercise()],
    });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.title.trim()) return setError('Title is required');
    if (form.exercises.some((ex) => !ex.name.trim())) {
      return setError('Every exercise needs a name');
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      date: form.date,
      notes: form.notes.trim(),
      exercises: form.exercises.map((ex) => ({
        name: ex.name.trim(),
        sets: Number(ex.sets) || 0,
        reps: Number(ex.reps) || 0,
        weight: Number(ex.weight) || 0,
      })),
    };

    setSaving(true);
    try {
      if (editingId) await fitnessApi.updateWorkout(editingId, payload);
      else await fitnessApi.createWorkout(payload);
      resetForm();
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id) => {
    try {
      await fitnessApi.deleteWorkout(id);
      if (editingId === id) resetForm();
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div ref={rootRef} className="space-y-6">
      <section
        data-animate="hero"
        className="relative overflow-hidden rounded-[2rem] border border-white/10"
      >
        <div
          className="hero-media min-h-[180px]"
          style={{ backgroundImage: `url(${TRAIN_IMG})` }}
        />
        <div className="relative z-10 p-6 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime-300">
            Training floor
          </p>
          <h2 className="display mt-2 text-3xl font-extrabold text-white md:text-4xl">
            Workout Logger
          </h2>
          <p className="mt-2 max-w-xl text-sm text-zinc-200">
            Build colorful routines with dynamic sets, reps, and weights.
          </p>
        </div>
      </section>

      {error && (
        <p className="rounded-2xl border border-orange-400/30 bg-orange-500/10 px-4 py-3 text-sm text-orange-200">
          {error}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card
          title={editingId ? 'Edit workout' : 'Create workout'}
          icon={<Dumbbell size={18} />}
        >
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Title" id="title">
                <input
                  id="title"
                  className={inputClassName}
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Push day"
                />
              </Field>
              <Field label="Category" id="category">
                <select
                  id="category"
                  className={inputClassName}
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value)}
                >
                  <option value="Strength">Strength</option>
                  <option value="Cardio">Cardio</option>
                </select>
              </Field>
              <Field label="Date" id="date">
                <input
                  id="date"
                  type="date"
                  className={inputClassName}
                  value={form.date}
                  onChange={(e) => updateField('date', e.target.value)}
                />
              </Field>
              <Field label="Notes" id="notes">
                <input
                  id="notes"
                  className={inputClassName}
                  value={form.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="Optional notes"
                />
              </Field>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-300">Exercises</h3>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      exercises: [...prev.exercises, emptyExercise()],
                    }))
                  }
                >
                  <Plus size={16} /> Add
                </Button>
              </div>

              {form.exercises.map((exercise, index) => (
                <div
                  key={`exercise-${index}`}
                  className="grid gap-2 rounded-2xl border border-white/8 bg-black/25 p-3 md:grid-cols-[1.4fr_repeat(3,0.7fr)_auto]"
                >
                  <input
                    className={inputClassName}
                    placeholder="Exercise name"
                    value={exercise.name}
                    onChange={(e) => updateExercise(index, 'name', e.target.value)}
                  />
                  <input
                    className={inputClassName}
                    type="number"
                    min="0"
                    placeholder="Sets"
                    value={exercise.sets}
                    onChange={(e) => updateExercise(index, 'sets', e.target.value)}
                  />
                  <input
                    className={inputClassName}
                    type="number"
                    min="0"
                    placeholder="Reps"
                    value={exercise.reps}
                    onChange={(e) => updateExercise(index, 'reps', e.target.value)}
                  />
                  <input
                    className={inputClassName}
                    type="number"
                    min="0"
                    placeholder="Weight"
                    value={exercise.weight}
                    onChange={(e) => updateExercise(index, 'weight', e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="danger"
                    disabled={form.exercises.length === 1}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        exercises: prev.exercises.filter((_, i) => i !== index),
                      }))
                    }
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Update workout' : 'Save workout'}
              </Button>
              {editingId && (
                <Button type="button" variant="ghost" onClick={resetForm}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>

        <Card title="Your workouts" icon={<Dumbbell size={18} />}>
          {loading ? (
            <p className="text-sm text-zinc-500">Loading…</p>
          ) : workouts.length === 0 ? (
            <p className="text-sm text-zinc-500">No workouts logged yet.</p>
          ) : (
            <ul className="space-y-3">
              {workouts.map((workout) => (
                <li
                  key={workout._id}
                  data-animate="item"
                  className="rounded-2xl border border-white/8 bg-black/25 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{workout.title}</p>
                      <p className="text-xs text-zinc-500">
                        {formatDisplayDate(workout.date)} · {workout.category}
                      </p>
                      <ul className="mt-2 space-y-1 text-sm text-zinc-300">
                        {(workout.exercises || []).map((ex, i) => (
                          <li key={`${workout._id}-${i}`}>
                            {ex.name}: {ex.sets}×{ex.reps}
                            {ex.weight ? ` @ ${ex.weight}` : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" onClick={() => startEdit(workout)}>
                        Edit
                      </Button>
                      <Button variant="danger" onClick={() => onDelete(workout._id)}>
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
