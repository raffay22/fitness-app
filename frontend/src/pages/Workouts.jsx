import { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Dumbbell,
  Flame,
  Layers,
  Minus,
  PenLine,
  Plus,
  Repeat,
  RotateCcw,
  Scale,
  Sparkles,
  Trash2,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Field, { inputClassName } from '../components/Field';
import { fitnessApi, getErrorMessage } from '../api/fitness';
import { useGsapReveal } from '../hooks/useGsapReveal';
import { formatDisplayDate, todayKey, toDateInputValue } from '../utils/dates';

// Standard library of exercises categorized by muscle group
const PRESET_EXERCISES = [
  {
    category: 'Chest',
    exercises: [
      'Barbell Bench Press',
      'Incline Dumbbell Press',
      'Incline Barbell Bench Press',
      'Dumbbell Chest Fly',
      'Cable Crossover',
      'Push-Ups',
      'Chest Dips',
    ],
  },
  {
    category: 'Back',
    exercises: [
      'Barbell Deadlift',
      'Pull-Ups / Chin-Ups',
      'Lat Pulldown',
      'Bent-Over Barbell Row',
      'Seated Cable Row',
      'Single-Arm Dumbbell Row',
      'Face Pull',
    ],
  },
  {
    category: 'Legs & Glutes',
    exercises: [
      'Barbell Back Squat',
      'Leg Press',
      'Romanian Deadlift (RDL)',
      'Walking Dumbbell Lunges',
      'Leg Extension',
      'Lying Hamstring Curl',
      'Standing Calf Raise',
      'Bulgarian Split Squat',
    ],
  },
  {
    category: 'Shoulders',
    exercises: [
      'Overhead Barbell Press',
      'Dumbbell Shoulder Press',
      'Dumbbell Lateral Raise',
      'Cable Lateral Raise',
      'Reverse Pec Deck Fly',
    ],
  },
  {
    category: 'Arms',
    exercises: [
      'Barbell Bicep Curl',
      'Dumbbell Hammer Curl',
      'Preacher Curl',
      'Tricep Rope Pushdown',
      'Skull Crushers',
      'Close-Grip Bench Press',
    ],
  },
  {
    category: 'Core & Cardio',
    exercises: [
      'Hanging Knee Raise',
      'Plank Hold',
      'Ab Wheel Rollout',
      'Russian Twists',
      'Treadmill Running',
      'Stationary Bike',
      'Rowing Machine',
      'Jump Rope',
    ],
  },
];

// Quick templates for real workout routines
const WORKOUT_TEMPLATES = [
  {
    title: 'Push Day (Chest, Shoulders, Triceps)',
    category: 'Strength',
    notes: 'Chest & front delts hypertrophy focus.',
    exercises: [
      { name: 'Barbell Bench Press', sets: 4, reps: 8, weight: 60 },
      { name: 'Incline Dumbbell Press', sets: 3, reps: 10, weight: 22 },
      { name: 'Dumbbell Lateral Raise', sets: 3, reps: 12, weight: 10 },
      { name: 'Tricep Rope Pushdown', sets: 3, reps: 12, weight: 25 },
    ],
  },
  {
    title: 'Pull Day (Back, Rear Delts, Biceps)',
    category: 'Strength',
    notes: 'Heavy pulls and lat focus.',
    exercises: [
      { name: 'Barbell Deadlift', sets: 3, reps: 6, weight: 100 },
      { name: 'Lat Pulldown', sets: 4, reps: 10, weight: 55 },
      { name: 'Bent-Over Barbell Row', sets: 3, reps: 8, weight: 50 },
      { name: 'Dumbbell Hammer Curl', sets: 3, reps: 12, weight: 14 },
    ],
  },
  {
    title: 'Leg Day (Quads, Hamstrings, Calves)',
    category: 'Strength',
    notes: 'Full lower body strength session.',
    exercises: [
      { name: 'Barbell Back Squat', sets: 4, reps: 8, weight: 80 },
      { name: 'Romanian Deadlift (RDL)', sets: 3, reps: 10, weight: 70 },
      { name: 'Leg Press', sets: 3, reps: 12, weight: 140 },
      { name: 'Standing Calf Raise', sets: 4, reps: 15, weight: 40 },
    ],
  },
  {
    title: 'Cardio & Core Conditioning',
    category: 'Cardio',
    notes: 'Zone 2 aerobic base and core stability.',
    exercises: [
      { name: 'Treadmill Running', sets: 1, reps: 30, weight: 0 },
      { name: 'Plank Hold', sets: 3, reps: 60, weight: 0 },
      { name: 'Hanging Knee Raise', sets: 3, reps: 15, weight: 0 },
    ],
  },
];

const findExerciseCategory = (name) => {
  if (!name) return 'Exercise';
  for (const group of PRESET_EXERCISES) {
    if (group.exercises.some((e) => e.toLowerCase() === name.trim().toLowerCase())) {
      return group.category;
    }
  }
  return 'Custom';
};

const emptyExercise = () => ({
  name: '',
  sets: 3,
  reps: 10,
  weight: 0,
  isCustom: false,
});

const emptyForm = () => ({
  title: '',
  category: 'Strength',
  date: todayKey(),
  durationMinutes: '',
  effort: 'moderate',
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
      exercises: prev.exercises.map((exercise, i) => {
        if (i !== index) return exercise;
        if (name === 'name') {
          return { ...exercise, name: value };
        }
        if (name === 'isCustom') {
          return { ...exercise, isCustom: value };
        }
        return { ...exercise, [name]: Math.max(0, Number(value) || 0) };
      }),
    }));
  };

  const applyTemplate = (template) => {
    setForm({
      title: template.title,
      category: template.category,
      date: form.date || todayKey(),
      notes: template.notes,
      exercises: template.exercises.map((ex) => ({
        name: ex.name,
        sets: ex.sets,
        reps: ex.reps,
        weight: ex.weight,
        isCustom: false,
      })),
    });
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
      durationMinutes: workout.durationMinutes ?? '',
      effort: workout.effort || 'moderate',
      notes: workout.notes || '',
      exercises:
        workout.exercises?.length > 0
          ? workout.exercises.map((ex) => ({
              name: ex.name || '',
              sets: ex.sets ?? 3,
              reps: ex.reps ?? 10,
              weight: ex.weight ?? 0,
              isCustom: !PRESET_EXERCISES.some((group) =>
                group.exercises.some((e) => e.toLowerCase() === (ex.name || '').toLowerCase())
              ),
            }))
          : [emptyExercise()],
    });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.title.trim()) return setError('Please enter a workout title');
    if (form.exercises.some((ex) => !ex.name || !ex.name.trim())) {
      return setError('Every exercise must have a valid name');
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      date: form.date,
      durationMinutes: form.durationMinutes === '' ? null : Number(form.durationMinutes),
      effort: form.effort,
      notes: form.notes.trim(),
      exercises: form.exercises.map((ex) => ({
        name: ex.name.trim(),
        sets: Math.max(1, Number(ex.sets) || 1),
        reps: Math.max(1, Number(ex.reps) || 1),
        weight: Math.max(0, Number(ex.weight) || 0),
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

  // Calculate workout summary statistics
  const totalVolume = form.exercises.reduce(
    (acc, ex) => acc + (Number(ex.sets) || 0) * (Number(ex.reps) || 0) * (Number(ex.weight) || 0),
    0
  );

  return (
    <div ref={rootRef} className="space-y-6">
      {/* Header Banner */}
      <section
        data-animate="hero"
        className="relative overflow-hidden rounded-[2rem] border border-white/10"
      >
        <div
          className="hero-media min-h-[190px]"
          style={{ backgroundImage: `url(${TRAIN_IMG})` }}
        />
        <div className="relative z-10 p-6 md:p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-xs font-semibold tracking-wide text-lime-300 backdrop-blur">
            <Flame size={14} /> Training floor
          </div>
          <h2 className="display mt-2 text-3xl font-extrabold text-white md:text-4xl">
            Workout Logger
          </h2>
          <p className="mt-2 max-w-xl text-sm text-zinc-200">
            Build and track standard workout routines with labeled sets, reps, load, and prebuilt exercise catalogs.
          </p>
        </div>
      </section>

      {error && (
        <p className="rounded-2xl border border-orange-400/30 bg-orange-500/10 px-4 py-3 text-sm text-orange-200">
          {error}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.18fr_0.82fr]">
        {/* Workout Creator / Editor Form */}
        <Card
          title={editingId ? 'Edit Workout' : 'Create Workout'}
          icon={<Dumbbell size={20} className="text-orange-400" />}
        >
          <form className="space-y-6" onSubmit={onSubmit}>
            {/* Quick Template Selector */}
            {!editingId && (
              <div className="rounded-2xl border border-white/8 bg-black/30 p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <Sparkles size={13} className="text-lime-300" />
                    Quick Routine Templates
                  </p>
                  <span className="text-[11px] text-zinc-500">1-click routine loader</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {WORKOUT_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl.title}
                      type="button"
                      onClick={() => applyTemplate(tmpl)}
                      className="group flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-lime-400/50 hover:bg-white/10 hover:text-white"
                    >
                      <Dumbbell size={12} className="text-lime-400 group-hover:scale-110 transition-transform" />
                      {tmpl.title.split(' (')[0]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* General Workout Info */}
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Workout Title" id="title">
                <input
                  id="title"
                  className={inputClassName}
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g. Push Day Heavy, Full Body Blast"
                />
              </Field>

              <Field label="Category" id="category">
                <select
                  id="category"
                  className={inputClassName}
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value)}
                >
                  <option value="Strength">Strength Training</option>
                  <option value="Cardio">Cardio & Conditioning</option>
                </select>
              </Field>

              <Field label="Workout Date" id="date">
                <input
                  id="date"
                  type="date"
                  className={inputClassName}
                  value={form.date}
                  onChange={(e) => updateField('date', e.target.value)}
                />
              </Field>

              <Field label="Duration (minutes)" id="durationMinutes">
                <input
                  id="durationMinutes"
                  type="number"
                  min="1"
                  step="1"
                  className={inputClassName}
                  value={form.durationMinutes}
                  onChange={(e) => updateField('durationMinutes', e.target.value)}
                  placeholder="e.g. 45"
                />
              </Field>

              <Field label="Effort" id="effort">
                <select
                  id="effort"
                  className={inputClassName}
                  value={form.effort}
                  onChange={(e) => updateField('effort', e.target.value)}
                >
                  <option value="light">Light</option>
                  <option value="moderate">Moderate</option>
                  <option value="vigorous">Vigorous</option>
                </select>
              </Field>

              <Field label="Session Notes & Focus" id="notes">
                <input
                  id="notes"
                  className={inputClassName}
                  value={form.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="e.g. Increased bench weight, felt high energy"
                />
              </Field>
            </div>

            {/* Exercises Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Layers size={17} className="text-lime-400" />
                    Exercises ({form.exercises.length})
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Add standard gym exercises with target sets, reps, and load
                  </p>
                </div>

                {totalVolume > 0 && (
                  <div className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1 text-xs font-mono text-zinc-300">
                    <Scale size={13} className="text-orange-400" />
                    Total Volume: <strong className="text-orange-300">{totalVolume.toLocaleString()} kg</strong>
                  </div>
                )}
              </div>

              {/* Exercise Cards */}
              <div className="space-y-4">
                {form.exercises.map((exercise, index) => {
                  const muscleGroup = findExerciseCategory(exercise.name);
                  const isPreset = PRESET_EXERCISES.some((group) =>
                    group.exercises.some((e) => e.toLowerCase() === (exercise.name || '').toLowerCase())
                  );

                  return (
                    <div
                      key={`exercise-${index}`}
                      className="rounded-2xl border border-white/10 bg-black/40 p-4 transition hover:border-white/20"
                    >
                      {/* Exercise Header */}
                      <div className="mb-3.5 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-lime-400/20 text-xs font-bold text-lime-300">
                            #{index + 1}
                          </span>
                          <span className="text-xs font-semibold uppercase tracking-wider rounded-md bg-white/10 px-2 py-0.5 text-zinc-300">
                            {muscleGroup}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateExercise(index, 'isCustom', !exercise.isCustom)
                            }
                            className="text-xs text-zinc-400 hover:text-lime-300 flex items-center gap-1 transition"
                            title="Switch between prebuilt list or custom typing"
                          >
                            <PenLine size={12} />
                            {exercise.isCustom ? 'Pick from library' : 'Custom name'}
                          </button>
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
                            className="!p-1.5 text-zinc-400 hover:text-red-400"
                            title="Remove exercise"
                          >
                            <Trash2 size={15} />
                          </Button>
                        </div>
                      </div>

                      {/* Exercise Name Selection */}
                      <div className="mb-4">
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                          Exercise Movement
                        </label>
                        {exercise.isCustom ? (
                          <div className="relative">
                            <input
                              className={inputClassName}
                              placeholder="e.g. Bulgarian Split Squat, Cable Kickbacks"
                              value={exercise.name}
                              onChange={(e) => updateExercise(index, 'name', e.target.value)}
                              autoFocus
                            />
                          </div>
                        ) : (
                          <div className="relative">
                            <select
                              className={`${inputClassName} cursor-pointer pr-10`}
                              value={exercise.isCustom ? '__custom__' : isPreset ? exercise.name : ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === '__custom__') {
                                  updateExercise(index, 'isCustom', true);
                                } else {
                                  updateExercise(index, 'name', val);
                                }
                              }}
                            >
                              <option value="" disabled>
                                -- Select an exercise from library --
                              </option>
                              {PRESET_EXERCISES.map((group) => (
                                <optgroup key={group.category} label={`━━ ${group.category} ━━`}>
                                  {group.exercises.map((exName) => (
                                    <option key={exName} value={exName}>
                                      {exName}
                                    </option>
                                  ))}
                                </optgroup>
                              ))}
                              <option value="__custom__">✍️ Custom exercise (type your own)...</option>
                            </select>
                            <ChevronDown
                              size={16}
                              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                            />
                          </div>
                        )}
                      </div>

                      {/* Clearly Labeled Metric Boxes: SETS, REPS, WEIGHT */}
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
                        {/* Sets Field with Steppers */}
                        <div className="rounded-xl border border-white/8 bg-black/50 p-2.5 sm:p-3">
                          <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-400">
                            <span className="flex items-center gap-1 text-lime-400">
                              <Layers size={13} /> Sets
                            </span>
                            <span className="text-[10px] font-normal text-zinc-500">Rounds</span>
                          </label>
                          <div className="flex items-center rounded-lg border border-white/10 bg-white/5 focus-within:border-lime-400">
                            <button
                              type="button"
                              onClick={() =>
                                updateExercise(index, 'sets', Math.max(1, (Number(exercise.sets) || 1) - 1))
                              }
                              className="px-2 py-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition rounded-l-lg"
                            >
                              <Minus size={13} />
                            </button>
                            <input
                              type="number"
                              min="1"
                              className="w-full bg-transparent text-center font-bold text-white outline-none text-sm sm:text-base py-1"
                              value={exercise.sets}
                              onChange={(e) => updateExercise(index, 'sets', e.target.value)}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateExercise(index, 'sets', (Number(exercise.sets) || 0) + 1)
                              }
                              className="px-2 py-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition rounded-r-lg"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                        </div>

                        {/* Reps Field with Steppers */}
                        <div className="rounded-xl border border-white/8 bg-black/50 p-2.5 sm:p-3">
                          <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-400">
                            <span className="flex items-center gap-1 text-cyan-400">
                              <Repeat size={13} /> Reps
                            </span>
                            <span className="text-[10px] font-normal text-zinc-500">Per set</span>
                          </label>
                          <div className="flex items-center rounded-lg border border-white/10 bg-white/5 focus-within:border-cyan-400">
                            <button
                              type="button"
                              onClick={() =>
                                updateExercise(index, 'reps', Math.max(1, (Number(exercise.reps) || 1) - 1))
                              }
                              className="px-2 py-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition rounded-l-lg"
                            >
                              <Minus size={13} />
                            </button>
                            <input
                              type="number"
                              min="1"
                              className="w-full bg-transparent text-center font-bold text-white outline-none text-sm sm:text-base py-1"
                              value={exercise.reps}
                              onChange={(e) => updateExercise(index, 'reps', e.target.value)}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateExercise(index, 'reps', (Number(exercise.reps) || 0) + 1)
                              }
                              className="px-2 py-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition rounded-r-lg"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                        </div>

                        {/* Weight Field with Steppers */}
                        <div className="rounded-xl border border-white/8 bg-black/50 p-2.5 sm:p-3">
                          <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-400">
                            <span className="flex items-center gap-1 text-orange-400">
                              <Dumbbell size={13} /> Weight
                            </span>
                            <span className="text-[10px] font-normal text-zinc-500">kg / lbs</span>
                          </label>
                          <div className="flex items-center rounded-lg border border-white/10 bg-white/5 focus-within:border-orange-400">
                            <button
                              type="button"
                              onClick={() =>
                                updateExercise(index, 'weight', Math.max(0, (Number(exercise.weight) || 0) - 2.5))
                              }
                              className="px-1.5 py-1.5 text-[11px] font-semibold text-zinc-400 hover:bg-white/10 hover:text-white transition rounded-l-lg"
                              title="Decrease 2.5 kg"
                            >
                              -2.5
                            </button>
                            <input
                              type="number"
                              min="0"
                              step="0.5"
                              className="w-full bg-transparent text-center font-bold text-white outline-none text-sm sm:text-base py-1"
                              value={exercise.weight}
                              onChange={(e) => updateExercise(index, 'weight', e.target.value)}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateExercise(index, 'weight', (Number(exercise.weight) || 0) + 2.5)
                              }
                              className="px-1.5 py-1.5 text-[11px] font-semibold text-zinc-400 hover:bg-white/10 hover:text-white transition rounded-r-lg"
                              title="Increase 2.5 kg"
                            >
                              +2.5
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Live Exercise Summary Footer */}
                      <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2.5 text-xs text-zinc-400">
                        <span>
                          Target:{' '}
                          <strong className="text-white">
                            {exercise.sets || 0} sets × {exercise.reps || 0} reps
                          </strong>{' '}
                          {Number(exercise.weight) > 0 ? (
                            <span className="text-orange-300 font-semibold">@ {exercise.weight} kg</span>
                          ) : (
                            <span className="text-zinc-500">(Bodyweight)</span>
                          )}
                        </span>
                        {Number(exercise.weight) > 0 && (
                          <span className="text-[11px] font-mono text-zinc-500">
                            Volume: {((Number(exercise.sets) || 0) * (Number(exercise.reps) || 0) * (Number(exercise.weight) || 0)).toLocaleString()} kg
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add Exercise Button */}
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    exercises: [...prev.exercises, emptyExercise()],
                  }))
                }
                className="w-full rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.02] p-3.5 text-sm font-semibold text-zinc-300 transition hover:border-lime-400/60 hover:bg-lime-400/5 hover:text-lime-300 flex items-center justify-center gap-2"
              >
                <Plus size={18} />
                Add Another Exercise
              </button>
            </div>

            {/* Form Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button type="submit" disabled={saving} className="min-w-[140px]">
                <CheckCircle2 size={17} />
                {saving ? 'Saving…' : editingId ? 'Update Workout' : 'Save Workout'}
              </Button>
              {editingId && (
                <Button type="button" variant="ghost" onClick={resetForm}>
                  <RotateCcw size={16} /> Cancel Edit
                </Button>
              )}
            </div>
          </form>
        </Card>

        {/* Workouts History List */}
        <Card
          title="Logged Workouts"
          icon={<Flame size={20} className="text-lime-400" />}
        >
          {loading ? (
            <p className="py-6 text-center text-sm text-zinc-500">Loading workout log…</p>
          ) : workouts.length === 0 ? (
            <div className="py-8 text-center">
              <Dumbbell size={32} className="mx-auto text-zinc-600 mb-2" />
              <p className="text-sm font-semibold text-zinc-400">No workouts logged yet</p>
              <p className="text-xs text-zinc-500 mt-1">Create your first training session using the form.</p>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {workouts.map((workout) => {
                const sessionVolume = (workout.exercises || []).reduce(
                  (sum, ex) => sum + (Number(ex.sets) || 0) * (Number(ex.reps) || 0) * (Number(ex.weight) || 0),
                  0
                );

                return (
                  <li
                    key={workout._id}
                    data-animate="item"
                    className="rounded-2xl border border-white/8 bg-black/30 p-4 transition hover:border-white/20"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-white text-base">{workout.title}</p>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                              workout.category === 'Cardio'
                                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                                : 'bg-orange-500/15 text-orange-300 border border-orange-500/30'
                            }`}
                          >
                            {workout.category}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 mt-1 flex items-center gap-1.5">
                          <Calendar size={12} />
                          {formatDisplayDate(workout.date)}
                          {workout.durationMinutes > 0 && (
                            <span>· {workout.durationMinutes} min</span>
                          )}
                          {sessionVolume > 0 && (
                            <span className="font-mono text-zinc-400">
                              · {sessionVolume.toLocaleString()} kg total
                            </span>
                          )}
                        </p>
                        {workout.notes && (
                          <p className="mt-1 text-xs italic text-zinc-400">"{workout.notes}"</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <Button variant="ghost" onClick={() => startEdit(workout)} className="!px-2.5 !py-1 text-xs">
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => onDelete(workout._id)}
                          className="!p-1.5 text-zinc-400 hover:text-red-400"
                          title="Delete workout"
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </div>

                    {/* Exercise Breakdown */}
                    <div className="mt-3 divide-y divide-white/5 rounded-xl border border-white/5 bg-black/40 p-2.5">
                      {(workout.exercises || []).map((ex, i) => (
                        <div
                          key={`${workout._id}-${i}`}
                          className="flex items-center justify-between py-1.5 text-xs first:pt-0 last:pb-0"
                        >
                          <span className="font-medium text-zinc-200">{ex.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-300">
                              {ex.sets} sets × {ex.reps} reps
                            </span>
                            {Number(ex.weight) > 0 ? (
                              <span className="font-semibold text-orange-300 font-mono">
                                {ex.weight} kg
                              </span>
                            ) : (
                              <span className="text-[11px] text-zinc-500">BW</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
