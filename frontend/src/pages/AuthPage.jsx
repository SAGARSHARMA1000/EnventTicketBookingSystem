import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { authApi } from '../api/client';
import { saveAuthSession } from '../utils/auth';
import LoginForm from '../components/LoginForm';
import bg3 from '../../assets/bg3.png';

export default function AuthPage({ initialMode = 'login', onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  const isRegister = mode === 'register';

  const handleLoginSubmit = async ({ email, password }) => {
    setError('');
    try {
      setSubmitting(true);
      const data = await authApi.login({ email, password });
      saveAuthSession(data.token, data.user);
      onAuthSuccess(data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(data.user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
    } catch (err) {
      const message = err.message || 'Login failed.';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      const data = await authApi.register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      saveAuthSession(data.token, data.user);
      onAuthSuccess(data.user);
      toast.success('Account created successfully!');
      navigate(data.user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
    } catch (err) {
      const message = err.message || 'Registration failed.';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cosmic relative flex min-h-[calc(100vh-65px)] items-center justify-center overflow-hidden px-4 py-8 sm:px-6 lg:px-10">
      {/* Ambient Glow Orbs */}
      <div className="animate-float-slow pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-[#d91b8f]/25 blur-3xl" />
      <div className="animate-float-slow pointer-events-none absolute -right-24 bottom-16 h-80 w-80 rounded-full bg-purple-600/20 blur-3xl" />


      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-4">
        {/* Left Visual Column with bg3.png */}
        <div className="animate-fade-in-up hidden flex-col items-center text-center lg:col-span-6 lg:flex">
          <div className="relative flex w-full max-w-xl items-center justify-center">
            <div className="pointer-events-none absolute h-96 w-96 rounded-full bg-[#d91b8f]/30 blur-3xl" />
            <img
              src={bg3}
              alt="EventPass Platform Illustration"
              className="animate-float-slow relative z-10 h-120 w-full object-contain drop-shadow-[0_18px_40px_rgba(217,27,143,0.35)] [mask-image:radial-gradient(ellipse_at_center,black_65%,transparent_98%)] xl:h-[500px]"
            />
          </div>

          <div className="-mt-1 space-y-3">
            <p className="text-4xl font-black uppercase tracking-wide text-white xl:text-5xl">
              LIVE EVENTS
            </p>
            <div className="magenta-ribbon inline-block px-6 py-1.5">
              <span className="text-5xl font-black uppercase tracking-wider text-white xl:text-6xl">
                PLATFORM
              </span>
            </div>
          </div>
        </div>

        {/* Right Frosted Glass Auth Card */}
        <div className="animate-fade-in-up mx-auto w-full max-w-md lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#23123c]/85 via-[#180d2c]/90 to-[#110820]/95 p-6 shadow-2xl backdrop-blur-2xl sm:p-10">
            {/* Top-Right Corner Grid Pattern */}
            <div
              aria-hidden="true"
              className="corner-grid-pattern pointer-events-none absolute -right-4 -top-4 h-44 w-44 opacity-60 [mask-image:radial-gradient(circle_at_top_right,black_20%,transparent_72%)]"
            />
            {/* Bottom-Left Corner Grid Pattern */}
            <div
              aria-hidden="true"
              className="corner-grid-pattern pointer-events-none absolute -bottom-4 -left-4 h-44 w-44 opacity-60 [mask-image:radial-gradient(circle_at_bottom_left,black_20%,transparent_72%)]"
            />

            <div className="relative z-10">
              {!isRegister ? (
              <LoginForm
                onSubmit={handleLoginSubmit}
                submitting={submitting}
                error={error}
                onSwitchToRegister={() => {
                  setMode('register');
                  setError('');
                }}
              />
            ) : (
              <div className="w-full">
                <div className="mb-7 text-center">
                  <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Create Account
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-400 sm:text-sm">
                    Join EventPass to book live events effortlessly
                  </p>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        minLength={2}
                        placeholder="Sagar Sharma"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-400 transition focus:border-[#ec1c97] focus:bg-white/10 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-400 transition focus:border-[#ec1c97] focus:bg-white/10 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        placeholder="••••••••••"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-11 text-sm text-white placeholder-slate-400 transition focus:border-[#ec1c97] focus:bg-white/10 focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ec1c97] to-[#b817d4] py-3 text-sm font-bold text-white shadow-[0_8px_28px_rgba(236,28,151,0.45)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Create Account'
                    )}
                  </button>
                </form>

                <p className="mt-6 text-center text-xs text-slate-400">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className="font-bold text-[#ec4899] transition hover:text-pink-300"
                  >
                    Sign In
                  </button>
                </p>
              </div>
            )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
