import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { useLoginMutation } from '@/features/auth/authApi';
import { useAuth } from '@/features/auth/useAuth';
import { Loader2 } from 'lucide-react';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(3, 'Password required'),
});
type FormData = z.infer<typeof schema>;

const DEMO_ACCOUNTS = [
  { role: 'Super Admin (HQ)', email: 'admin@franchiseforge.com', password: 'admin123', color: 'blue' },
  { role: 'Franchisor Staff', email: 'ops@franchiseforge.com', password: 'ops123', color: 'purple' },
  { role: 'Franchisee Owner', email: 'owner1@pizzapalace.com', password: 'owner123', color: 'amber' },
  { role: 'Location Manager', email: 'mgr1@pizzapalace.com', password: 'mgr123', color: 'emerald' },
];

const colorMap: Record<string, string> = {
  blue: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  purple: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  amber: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
};

export function LoginPage() {
  const { t } = useTranslation();
  const { isAuthenticated, login } = useAuth();
  const [loginMutation, { isLoading }] = useLoginMutation();
  const [loadingAccount, setLoadingAccount] = useState<string | null>(null);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (data: FormData) => {
    try {
      const result = await loginMutation(data).unwrap();
      login(result.token, result.user);
      toast.success(`Welcome back, ${result.user.name.split(' ')[0]}!`);
    } catch {
      toast.error(t('auth.invalidCredentials'));
    }
  };

  const quickLogin = async (email: string, password: string) => {
    setLoadingAccount(email);
    try {
      const result = await loginMutation({ email, password }).unwrap();
      login(result.token, result.user);
      toast.success(`Welcome back, ${result.user.name.split(' ')[0]}!`);
    } catch {
      toast.error('Login failed');
    } finally {
      setLoadingAccount(null);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/20">
            FF
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">FranchiseForge HQ</h1>
            <p className="text-xs text-muted-foreground">Enterprise Franchise Management</p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-2xl p-7 shadow-2xl">
          <h2 className="text-lg font-bold text-foreground mb-1">{t('auth.login')}</h2>
          <p className="text-sm text-muted-foreground mb-6">Sign in to your account</p>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mb-6">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                {t('auth.email')}
              </label>
              <input
                {...register('email')}
                type="email"
                placeholder="you@example.com"
                className="w-full px-3 py-2.5 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors"
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                {t('auth.password')}
              </label>
              <input
                {...register('password')}
                type="password"
                placeholder="••••••••"
                className="w-full px-3 py-2.5 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors"
              />
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading && <Loader2 size={15} className="animate-spin" />}
              {t('auth.loginBtn')}
            </button>
          </form>

          {/* Divider */}
          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center">
              <span className="bg-card px-3 text-xs text-muted-foreground">{t('auth.selectRole')}</span>
            </div>
          </div>

          {/* Quick login */}
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map(acc => (
              <button
                key={acc.email}
                onClick={() => {
                  setValue('email', acc.email);
                  setValue('password', acc.password);
                  quickLogin(acc.email, acc.password);
                }}
                disabled={loadingAccount === acc.email}
                className="flex items-center gap-2 p-2.5 rounded-lg border border-border bg-muted/50 hover:bg-muted hover:border-border/80 transition-all text-left group"
              >
                <div className={`w-7 h-7 rounded-lg border flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${colorMap[acc.color]}`}>
                  {loadingAccount === acc.email
                    ? <Loader2 size={11} className="animate-spin" />
                    : acc.role.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate leading-tight">{acc.role}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{acc.email.split('@')[0]}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          In-memory demo — data resets on server restart
        </p>
      </div>
    </div>
  );
}
