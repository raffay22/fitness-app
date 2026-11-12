import { useEffect, useMemo, useState } from 'react';
import { Apple, Plus, Trash2 } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Field, { inputClassName } from '../components/Field';
import { fitnessApi, getErrorMessage } from '../api/fitness';
import { useGsapReveal } from '../hooks/useGsapReveal';
import { todayKey } from '../utils/dates';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
const emptyFood = () => ({ name: '', quantity: '' });
const emptyForm = (date = todayKey()) => ({
  mealType: 'Breakfast',
  date,
  calories: '',
  protein: '',
  carbs: '',
  fats: '',
  foodItems: [emptyFood()],
});

const FOOD_IMG = '/images/hero-food.jpg';

export default function Nutrition() {
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [meals, setMeals] = useState([]);
  const [form, setForm] = useState(emptyForm());
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const rootRef = useGsapReveal([loading, meals.length, selectedDate]);

  const load = async (date = selectedDate) => {
    setLoading(true);
    setError('');
    try {
      setMeals(await fitnessApi.getNutrition(date));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(selectedDate);
    setForm((prev) => ({ ...prev, date: selectedDate }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  const totals = useMemo(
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

  const grouped = useMemo(() => {
    const map = Object.fromEntries(MEAL_TYPES.map((type) => [type, []]));
    meals.forEach((meal) => {
      if (map[meal.mealType]) map[meal.mealType].push(meal);
      else map.Snack.push(meal);
    });
    return map;
  }, [meals]);

  const updateFood = (index, name, value) => {
    setForm((prev) => ({
      ...prev,
      foodItems: prev.foodItems.map((item, i) =>
        i === index ? { ...item, [name]: value } : item
      ),
    }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.foodItems.some((item) => !item.name.trim() || !item.quantity.trim())) {
      return setError('Each food item needs a name and quantity');
    }
    if (form.calories === '' || Number(form.calories) < 0) {
      return setError('Calories are required');
    }

    setSaving(true);
    try {
      await fitnessApi.createMeal({
        mealType: form.mealType,
        date: form.date,
        calories: Number(form.calories),
        macros: {
          protein: Number(form.protein) || 0,
          carbs: Number(form.carbs) || 0,
          fats: Number(form.fats) || 0,
        },
        foodItems: form.foodItems.map((item) => ({
          name: item.name.trim(),
          quantity: item.quantity.trim(),
        })),
      });
      setForm(emptyForm(selectedDate));
      await load(selectedDate);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={rootRef} className="space-y-6">
      <section
        data-animate="hero"
        className="relative overflow-hidden rounded-[2rem] border border-white/10"
      >
        <div className="hero-media min-h-[180px]" style={{ backgroundImage: `url(${FOOD_IMG})` }} />
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 p-6 md:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              Fuel station
            </p>
            <h2 className="display mt-2 text-3xl font-extrabold text-white md:text-4xl">
              Nutrition Tracker
            </h2>
            <p className="mt-2 text-sm text-zinc-200">
              Log colorful meals and watch macros update live.
            </p>
          </div>
          <Field label="Day" id="selectedDate" className="w-44">
            <input
              id="selectedDate"
              type="date"
              className={inputClassName}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </Field>
        </div>
      </section>

      {error && (
        <p className="rounded-2xl border border-orange-400/30 bg-orange-500/10 px-4 py-3 text-sm text-orange-200">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Calories', totals.calories, 'text-orange-300', 'stat-glow-orange'],
          ['Protein', totals.protein, 'text-lime-300', 'stat-glow-lime'],
          ['Carbs', totals.carbs, 'text-cyan-300', 'stat-glow-cyan'],
          ['Fats', totals.fats, 'text-violet-300', 'stat-glow-violet'],
        ].map(([label, value, color, glow]) => (
          <Card key={label} className={`${glow} !p-4`}>
            <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">{label}</p>
            <p className={`mt-2 text-3xl font-extrabold ${color}`}>
              {loading ? '—' : Math.round(value)}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card title="Log a meal" icon={<Apple size={18} />}>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Meal type" id="mealType">
                <select
                  id="mealType"
                  className={inputClassName}
                  value={form.mealType}
                  onChange={(e) => setForm((prev) => ({ ...prev, mealType: e.target.value }))}
                >
                  {MEAL_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Date" id="mealDate">
                <input
                  id="mealDate"
                  type="date"
                  className={inputClassName}
                  value={form.date}
                  onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                />
              </Field>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-300">Food items</h3>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      foodItems: [...prev.foodItems, emptyFood()],
                    }))
                  }
                >
                  <Plus size={16} /> Add
                </Button>
              </div>
              {form.foodItems.map((item, index) => (
                <div key={`food-${index}`} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                  <input
                    className={inputClassName}
                    placeholder="Food name"
                    value={item.name}
                    onChange={(e) => updateFood(index, 'name', e.target.value)}
                  />
                  <input
                    className={inputClassName}
                    placeholder="Quantity"
                    value={item.quantity}
                    onChange={(e) => updateFood(index, 'quantity', e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="danger"
                    disabled={form.foodItems.length === 1}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        foodItems: prev.foodItems.filter((_, i) => i !== index),
                      }))
                    }
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              {['calories', 'protein', 'carbs', 'fats'].map((field) => (
                <Field key={field} label={field[0].toUpperCase() + field.slice(1)} id={field}>
                  <input
                    id={field}
                    type="number"
                    min="0"
                    className={inputClassName}
                    value={form[field]}
                    onChange={(e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))}
                  />
                </Field>
              ))}
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save meal'}
            </Button>
          </form>
        </Card>

        <div className="space-y-4">
          {MEAL_TYPES.map((type) => (
            <Card key={type} title={type} icon={<Apple size={16} />}>
              {loading ? (
                <p className="text-sm text-zinc-500">Loading…</p>
              ) : grouped[type].length === 0 ? (
                <p className="text-sm text-zinc-500">No {type.toLowerCase()} logged.</p>
              ) : (
                <ul className="space-y-3">
                  {grouped[type].map((meal) => (
                    <li
                      key={meal._id}
                      data-animate="item"
                      className="rounded-2xl border border-white/8 bg-black/25 p-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-white">
                            {(meal.foodItems || [])
                              .map((item) => `${item.name} (${item.quantity})`)
                              .join(', ')}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">
                            {meal.calories} kcal · P {meal.macros?.protein || 0} · C{' '}
                            {meal.macros?.carbs || 0} · F {meal.macros?.fats || 0}
                          </p>
                        </div>
                        <Button
                          variant="danger"
                          onClick={async () => {
                            try {
                              await fitnessApi.deleteMeal(meal._id);
                              await load(selectedDate);
                            } catch (err) {
                              setError(getErrorMessage(err));
                            }
                          }}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
