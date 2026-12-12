import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Loader2, User, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';

export default function LoginForm({ onSubmit, submitting, error, onSwitchToRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit({ email: email.trim(), password, rememberMe });
  };

  return (
    <div className="w-full">
      <div className="mb-7 text-center">
        <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Welcome Back
        </h2>
        <p className="mt-1.5 text-xs text-slate-400 sm:text-sm">
          Log in to your EventPass account
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">Email</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              required
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-400 transition focus:border-[#ec1c97] focus:bg-white/10 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              placeholder="••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-11 text-sm text-white placeholder-slate-400 transition focus:border-[#ec1c97] focus:bg-white/10 focus:outline-none"
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-slate-300">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 accent-[#ec1c97]"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={() => toast.info('Contact your administrator to reset your password.')}
            className="font-medium text-[#ec4899] transition hover:text-pink-300"
          >
            Forgot password?
          </button>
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
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Login'}
        </button>
      </form>

      {/* For Testing Divider */}
      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-white/15" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          For Testing
        </span>
        <span className="h-px flex-1 bg-white/15" />
      </div>

      {/* Demo Credentials Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setEmail('user@gmail.com');
            setPassword('user@123');
            toast.info('Demo User credentials filled!');
          }}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-bold text-slate-200 transition hover:border-[#ec1c97] hover:bg-white/10 hover:text-white"
        >
          <User className="h-3.5 w-3.5 text-[#ec4899]" />
          Demo User
        </button>

        <button
          type="button"
          onClick={() => {
            setEmail('admin@gmail.com');
            setPassword('admin@123');
            toast.info('Demo Admin credentials filled!');
          }}
          className="flex items-center justify-center gap-2 rounded-xl border border-fuchsia-500/30 bg-[#d91b8f]/15 px-3 py-2.5 text-xs font-bold text-pink-200 transition hover:border-[#ec1c97] hover:bg-[#d91b8f]/25 hover:text-white"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[#ec4899]" />
          Demo Admin
        </button>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-bold text-[#ec4899] transition hover:text-pink-300"
        >
          Create Account
        </button>
      </p>
    </div>
  );
}
