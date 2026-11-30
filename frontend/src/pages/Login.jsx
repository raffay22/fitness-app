import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { Dumbbell, Flame, Lock, Mail, Sparkles } from 'lucide-react';
import Button from '../components/Button';
import Field, { inputClassName } from '../components/Field';
import AppBackground from '../components/AppBackground';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/fitness';

const emailPattern = /^\S+@\S+\.\S+$/;
const HERO_IMG = '/images/hero-gym.jpg';

export default function Login() {
  const { login, startDemo, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const panelRef = useRef(null);
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-login="panel"]',
        { autoAlpha: 0, y: 40 },
        { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }
      );
      gsap.fromTo(
        '[data-login="media"]',
        { autoAlpha: 0, scale: 1.08 },
        { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'power2.out' }
      );
    }, panelRef);
    return () => ctx.revert();
  }, []);

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = () => {
    const next = {};
    if (!emailPattern.test(form.email.trim())) next.email = 'Enter a valid email';
    if (form.password.length < 6) next.password = 'Min 6 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate('/dashboard');
    } catch (error) {
      setSubmitError(
        getErrorMessage(error, 'Unable to sign in. Try Demo mode if the API is offline.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={panelRef} className="app-shell">
      <AppBackground />
      <div className="app-content mx-auto grid min-h-screen max-w-6xl items-center gap-6 px-4 py-8 lg:grid-cols-2">
        <section
          data-login="media"
          className="relative hidden min-h-[520px] overflow-hidden rounded-[2rem] border border-white/10 lg:block"
        >
          <div className="hero-media" style={{ backgroundImage: `url(${HERO_IMG})` }} />
          <div className="relative z-10 flex h-full flex-col justify-between p-8">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-xs font-semibold text-lime-300 backdrop-blur">
              <Flame size={14} /> Peak performance mode
            </div>
            <div>
              <h1 className="display text-5xl font-extrabold leading-tight text-white">
                Train loud.
                <br />
                Track clean.
              </h1>
              <p className="mt-4 max-w-md text-zinc-200">
                PulseFit turns workouts, meals, and progress into one colorful command center.
              </p>
            </div>
          </div>
        </section>

        <section data-login="panel" className="glass-card p-6 md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-lime-400 text-black">
              <Sparkles size={22} />
            </div>
            <div>
              <p className="display text-2xl font-extrabold">
                Pulse<span className="text-orange-400">Fit</span>
              </p>
              <p className="text-sm text-zinc-400">Sign in to your training hub</p>
            </div>
          </div>

          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            <Field label="Email" id="email" error={errors.email}>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={`${inputClassName} input-with-icon`}
                  value={form.email}
                  onChange={onChange}
                  placeholder="you@example.com"
                />
              </div>
            </Field>

            <Field label="Password" id="password" error={errors.password}>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input
                  id="password"
                  name="password"
                  type="password"
                  className={`${inputClassName} input-with-icon`}
                  value={form.password}
                  onChange={onChange}
                  placeholder="••••••••"
                />
              </div>
            </Field>

            {submitError && (
              <p className="rounded-2xl border border-orange-400/30 bg-orange-500/10 px-3 py-2 text-sm text-orange-200">
                {submitError}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              <Dumbbell size={16} />
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-zinc-500">
            <div className="h-px flex-1 bg-white/10" />
            or
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <Button
            variant="secondary"
            className="w-full"
            onClick={() => {
              startDemo();
              navigate('/dashboard');
            }}
          >
            <Flame size={16} />
            Continue as Guest (Demo)
          </Button>

          <p className="mt-6 text-center text-sm text-zinc-400">
            New here?{' '}
            <Link className="font-semibold text-cyan-300 hover:text-cyan-200" to="/register">
              Create an account
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
