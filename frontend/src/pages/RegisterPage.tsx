import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Compass, Lock, Sparkles } from 'lucide-react';
import { registerSchema } from '../schemas';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

type RegisterForm = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const { setSession } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterForm) => {
    setSubmitting(true);
    try {
      const auth = await authService.register(values);
      setSession(auth);
      showToast('Account created', 'success', 'Welcome to Lost and Found Item Registry!');
      navigate('/dashboard');
    } catch (err) {
      showToast('Registration failed', 'error', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#FAF9F6] dark:bg-[#0B0E14]">
      {/* Left Half: Application Name & Value Proposition */}
      <div className="bg-[#172033] dark:bg-[#070A10] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        <Link to="/" className="inline-flex items-center gap-3 w-fit">
          <div className="h-10 w-10 rounded-xl bg-[#315EF5] dark:bg-[#38BDF8] flex items-center justify-center text-white dark:text-[#0B0E14]">
            <Compass className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-white">
            Lost and Found Item Registry
          </span>
        </Link>

        <div className="my-12 lg:my-0 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-sky-300 text-xs font-medium">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Matching &amp; Verified Recovery
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
            Lost and Found Item Registry
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Create your free account to report lost or found items, receive instant match alerts, and
            coordinate safe physical recovery.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#38BDF8] shrink-0" />
              Instant notifications when a match is found
            </li>
            <li className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 text-[#38BDF8] shrink-0" />
              Secure ownership verification &amp; private evidence
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#38BDF8] shrink-0" />
              Real-time chat with read receipts
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-400">
          &copy; {new Date().getFullYear()} Lost and Found Item Registry
        </p>
      </div>

      {/* Right Half: Login / Register Switch & Form */}
      <div className="flex flex-col justify-center items-center px-6 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="grid grid-cols-2 p-1 bg-slate-200/70 dark:bg-[#111622] rounded-xl border border-slate-200/80 dark:border-slate-800">
            <Link
              to="/login"
              className="py-2 text-center text-sm font-medium rounded-lg text-slate-600 dark:text-slate-300 hover:text-[#172033] dark:hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <div className="py-2 text-center text-sm font-semibold rounded-lg bg-white dark:bg-[#38BDF8] text-[#172033] dark:text-[#0B0E14] shadow-sm">
              Register
            </div>
          </div>

          <div className="bg-white dark:bg-[#111622] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 shadow-card">
            <h2 className="font-display text-xl font-bold text-[#172033] dark:text-white">
              Create your account
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Report lost or found items and receive instant match alerts.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <Input
                label="Full name"
                placeholder="Alice Chen"
                error={errors.fullName?.message}
                {...register('fullName')}
              />
              <Input
                label="Email address"
                type="email"
                placeholder="alice@example.com"
                error={errors.email?.message}
                {...register('email')}
              />
              <Input
                label="Password"
                type="password"
                placeholder="Minimum 8 characters"
                error={errors.password?.message}
                {...register('password')}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="City (optional)"
                  placeholder="San Francisco"
                  error={errors.city?.message}
                  {...register('city')}
                />
                <Input
                  label="Phone (optional)"
                  placeholder="+1 555 0199"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>

              <Button type="submit" loading={submitting} className="w-full" size="lg">
                Create account
              </Button>
            </form>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-[#315EF5] dark:text-[#38BDF8] font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
