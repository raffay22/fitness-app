import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { Flame, Lock, Mail, Sparkles, UserRound } from 'lucide-react';
import AppBackground from '../components/AppBackground';
import Button from '../components/Button';
import Field, { inputClassName } from '../components/Field';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/fitness';

const emailPattern = /^\S+@\S+\.\S+$/;
const HERO_IMG = '/images/hero-train.jpg';

export default function Register() {
  const { register, startDemo, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-reg="panel"]',
        { autoAlpha: 0, y: 36 },
        { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power3.out' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = () => {
    const next = {};
    if (form.username.trim().length < 2) next.username = 'At least 2 characters';
    if (!emailPattern.test(form.email.trim())) next.email = 'Enter a valid email';
    if (form.password.length < 6) next.password = 'Min 6 characters';
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match';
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
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate('/dashboard');
    } catch (error) {
      setSubmitError(getErrorMessage(error, 'Unable to register right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={rootRef} className="app-shell">
      <AppBackground />
      <div className="app-content mx-auto grid min-h-screen max-w-6xl items-center gap-6 px-4 py-8 lg:grid-cols-2">
        <section className="relative hidden min-h-[560px] overflow-hidden rounded-[2rem] border border-white/10 lg:block">
          <div className="hero-media" style={{ backgroundImage: `url(${HERO_IMG})` }} />
          <div className="relative z-10 flex h-full flex-col justify-end p-8">
            <h1 className="display text-5xl font-extrabold text-white">
              Build your
              <br />
              athlete identity.
            </h1>
            <p className="mt-3 max-w-md text-zinc-200">
              Colorful tracking for strength, fuel, and body progress — made for phones and desks.
            </p>
          </div>
        </section>

        <section data-reg="panel" className="glass-card p-6 md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-400 text-black">
              <Sparkles size={22} />
            </div>
            <div>
              <p className="display text-2xl font-extrabold">Join PulseFit</p>
              <p className="text-sm text-zinc-400">Create your training account</p>
            </div>
          </div>

          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            <Field label="Username" id="username" error={errors.username}>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input
                  id="username"
                  name="username"
                  className={`${inputClassName} input-with-icon`}
                  value={form.username}
                  onChange={onChange}
                  placeholder="Athlete name"
                />
              </div>
            </Field>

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
                  placeholder="At least 6 characters"
                />
              </div>
            </Field>

            <Field label="Confirm password" id="confirmPassword" error={errors.confirmPassword}>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  className={`${inputClassName} input-with-icon`}
                  value={form.confirmPassword}
                  onChange={onChange}
                  placeholder="Repeat password"
                />
              </div>
            </Field>

            {submitError && (
              <p className="rounded-2xl border border-orange-400/30 bg-orange-500/10 px-3 py-2 text-sm text-orange-200">
                {submitError}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Creating…' : 'Create account'}
            </Button>
          </form>

          <Button
            variant="ghost"
            className="mt-4 w-full"
            onClick={() => {
              startDemo();
              navigate('/dashboard');
            }}
          >
            <Flame size={16} />
            Skip for now — Demo mode
          </Button>

          <p className="mt-6 text-center text-sm text-zinc-400">
            Already training?{' '}
            <Link className="font-semibold text-lime-300 hover:text-lime-200" to="/login">
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
