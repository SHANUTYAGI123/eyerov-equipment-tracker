import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Anchor, Eye, EyeOff, KeyRound, Loader2, Lock, Mail, Radio, User as UserIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../services/api';

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters').max(100),
    role: z.enum(['OPERATOR', 'ADMIN']),
    adminSecret: z.string().optional(),
  })
  .refine(
    (data) => data.role !== 'ADMIN' || (data.adminSecret && data.adminSecret.trim().length > 0),
    {
      message: 'Admin registration secret key is required',
      path: ['adminSecret'],
    }
  );

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'OPERATOR',
      adminSecret: '',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);
    try {
      await registerUser(
        values.name,
        values.email,
        values.password,
        values.role,
        values.role === 'ADMIN' ? values.adminSecret : undefined
      );
      showToast('Account created successfully', 'success');
      navigate('/', { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Registration failed');
      setServerError(msg);
      showToast(msg, 'error');
    }
  };

  return (
    <div className="grid min-h-screen bg-[#080F1D] lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-slate-800/80 bg-[#0D1728] p-12 lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 30% 40%, rgba(34, 211, 238, 0.25), transparent 55%), linear-gradient(to right, rgba(30, 51, 80, 0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(30, 51, 80, 0.4) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 40px 40px, 40px 40px',
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#22D3EE]/35 bg-[#22D3EE]/10 text-[#22D3EE]">
            <Anchor className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-bold tracking-widest text-white uppercase">
              EyeROV
            </span>
            <span className="block text-xs text-[#22D3EE]">Subsea Robotics R&D</span>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-3 py-1 text-xs font-medium text-[#22D3EE]">
            <Radio className="h-3.5 w-3.5" />
            Role-Based Fleet Operations
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white leading-snug">
            Join the R&D engineering and field operations workspace.
          </h2>
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            Register as an Operator for live status updates and subsystem tracking, or as an
            Admin for full inventory lifecycle management.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-slate-800 pt-6 text-xs text-slate-500">
          <span>EyeROV Equipment Tracker</span>
          <span>Encrypted Session Auth</span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
              Create Operator Account
            </h1>
            <p className="mt-1.5 text-sm text-[#94A3B8]">
              Set up your credentials for EyeROV Subsea Ops
            </p>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#0D1728] p-6 shadow-xl">
            {serverError && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300"
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <UserIcon className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="Aarav Nair"
                    {...register('name')}
                    className="pl-10"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="engineer@eyerov.com"
                    {...register('email')}
                    className="pl-10"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 6 characters"
                    {...register('password')}
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="role"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Role
                </label>
                <select
                  id="role"
                  {...register('role')}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-700/80 bg-[#080F1D] px-3 text-sm text-slate-100 focus:border-[#22D3EE] focus:outline-none focus:ring-1 focus:ring-[#22D3EE]"
                >
                  <option value="OPERATOR">Operator (View &amp; Update Status)</option>
                  <option value="ADMIN">Admin (Full CRUD & Delete Access)</option>
                </select>
              </div>

              {selectedRole === 'ADMIN' && (
                <div>
                  <label
                    htmlFor="adminSecret"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Admin Secret Key
                  </label>
                  <div className="relative mt-1.5">
                    <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <Input
                      id="adminSecret"
                      type="password"
                      placeholder="Enter admin registration key"
                      {...register('adminSecret')}
                      className="pl-10"
                    />
                  </div>
                  {errors.adminSecret && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.adminSecret.message}</p>
                  )}
                </div>
              )}

              <Button type="submit" disabled={isSubmitting} className="w-full h-10">
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSubmitting ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-[#94A3B8]">
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-[#22D3EE] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
