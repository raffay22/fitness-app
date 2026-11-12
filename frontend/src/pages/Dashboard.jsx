import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Apple,
  ArrowRight,
  Dumbbell,
  Flame,
  Salad,
  Zap,
} from 'lucide-react';
import Card from '../components/Card';
import { fitnessApi, getErrorMessage } from '../api/fitness';
import { useAuth } from '../context/AuthContext';
import { useGsapReveal } from '../hooks/useGsapReveal';
import { formatDisplayDate, todayKey } from '../utils/dates';

const HERO_IMG = '/images/hero-dash.jpg';

export default function Dashboard() {
  const { user, isDemo } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [meals, setMeals] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const rootRef = useGsapReveal([loading]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [workoutData, mealData] = await Promise.all([
          fitnessApi.getWorkouts(),
          fitnessApi.getNutrition(todayKey()),
        ]);
        if (!active) return;
        setWorkouts(workoutData);
        setMeals(mealData);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Could not load dashboard data'));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const recentWorkouts = useMemo(() => workouts.slice(0, 5), [workouts]);
  const nutritionSummary = useMemo(
    () =>
      meals.reduce(
        (acc, meal) => {
          acc.calories += Number(meal.calories) || 0;
          acc.protein += Number(meal.macros?.protein) || 0;
          acc.carbs += Number(meal.macros?.carbs) || 0;
          acc.fats += Number(meal.macros?.fats) || 0;
          return acc;
        },
        { calories: 0, protein: 0, carbs: 0, fats: 0 }
      ),
    [meals]
  );

  const stats = [
    {
      label: 'Calories today',
      value: nutritionSummary.calories,
      icon: Flame,
      color: 'text-orange-300',
      glow: 'stat-glow-orange',
    },
    {
      label: 'Protein',
      value: nutritionSummary.protein,
      icon: Zap,
      color: 'text-lime-300',
      glow: 'stat-glow-lime',
    },
    {
      label: 'Carbs',
      value: nutritionSummary.carbs,
      icon: Salad,
      color: 'text-cyan-300',
      glow: 'stat-glow-cyan',
    },
    {
      label: 'Fats',
      value: nutritionSummary.fats,
      icon: Apple,
      color: 'text-violet-300',
      glow: 'stat-glow-violet',
    },
  ];

  return (
    <div ref={rootRef} className="space-y-6">
      <section
        data-animate="hero"
        className="relative overflow-hidden rounded-[2rem] border border-white/10 min-h-[280px]"
      >
        <div className="hero-media" style={{ backgroundImage: `url(${HERO_IMG})` }} />
        <div className="relative z-10 flex h-full flex-col justify-between gap-8 p-6 md:p-8">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-lime-300 backdrop-blur">
            <Flame size={14} />
            {isDemo ? 'Demo athlete cockpit' : 'Live training cockpit'}
          </div>
          <div>
            <h2 className="display text-3xl font-extrabold text-white md:text-5xl">
              Hey {user?.username || 'Athlete'},
              <br />
              make today count.
            </h2>
            <p className="mt-3 max-w-xl text-sm text-zinc-200 md:text-base">
              {isDemo
                ? 'Exploring with colorful sample data until MongoDB is connected.'
                : `Signed in as ${user?.email}. Your workouts, meals, and metrics in one place.`}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/workouts"
                className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-black"
              >
                <Dumbbell size={16} /> Log workout <ArrowRight size={16} />
              </Link>
              <Link
                to="/nutrition"
                className="inline-flex items-center gap-2 rounded-2xl bg-lime-400 px-4 py-2.5 text-sm font-semibold text-black"
              >
                <Apple size={16} /> Log meal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <p className="rounded-2xl border border-orange-400/30 bg-orange-500/10 px-4 py-3 text-sm text-orange-200">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className={`${stat.glow} !p-4`} animate>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">
                    {stat.label}
                  </p>
                  <p className={`mt-2 text-3xl font-extrabold ${stat.color}`}>
                    {loading ? '—' : Math.round(stat.value)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/5 p-2 text-zinc-300">
                  <Icon size={18} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Recent workouts" icon={<Dumbbell size={18} />}>
          {loading ? (
            <p className="text-sm text-zinc-500">Loading workouts…</p>
          ) : recentWorkouts.length === 0 ? (
            <p className="text-sm text-zinc-500">No workouts yet. Start your first session.</p>
          ) : (
            <ul className="space-y-3">
              {recentWorkouts.map((workout) => (
                <li
                  key={workout._id}
                  data-animate="item"
                  className="rounded-2xl border border-white/8 bg-black/25 px-4 py-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white">{workout.title}</p>
                      <p className="text-xs text-zinc-500">
                        {formatDisplayDate(workout.date)} · {workout.exercises?.length || 0}{' '}
                        exercises
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        workout.category === 'Strength'
                          ? 'bg-orange-500/15 text-orange-300'
                          : 'bg-cyan-500/15 text-cyan-300'
                      }`}
                    >
                      {workout.category}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Today’s nutrition" icon={<Apple size={18} />}>
          {loading ? (
            <p className="text-sm text-zinc-500">Loading meals…</p>
          ) : meals.length === 0 ? (
            <p className="text-sm text-zinc-500">No meals logged for today.</p>
          ) : (
            <ul className="space-y-3">
              {meals.map((meal) => (
                <li
                  key={meal._id}
                  data-animate="item"
                  className="rounded-2xl border border-white/8 bg-black/25 px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white">{meal.mealType}</p>
                      <p className="text-xs text-zinc-500">
                        {(meal.foodItems || []).map((item) => item.name).join(', ') || 'No items'}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-lime-300">{meal.calories} kcal</p>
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
