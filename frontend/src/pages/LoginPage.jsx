import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import clsx from 'clsx';
import { login } from '../api/auth';
import useAuthStore from '../stores/authStore';
import { FormField } from '../components/ui/FormField';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

/**
 * Login page — centered card on dark background with gradient accent.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setAuth(data.token, data.user);
      navigate('/', { replace: true });
    },
  });

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      loginMutation.mutate({ email, password });
    },
    [email, password, loginMutation],
  );

  const errorMessage =
    loginMutation.isError
      ? loginMutation.error?.response?.data?.detail ||
        loginMutation.error?.response?.data?.message ||
        loginMutation.error?.message ||
        'Invalid email or password'
      : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      {/* Gradient glow behind card */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        aria-hidden="true"
      >
        <div className="h-[480px] w-[480px] rounded-full bg-gradient-to-br from-primary-600/20 to-secondary-600/20 blur-3xl" />
      </div>

      <Card
        glass
        className={clsx(
          'relative z-10 w-full max-w-md p-8',
          'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-500',
        )}
      >
        {/* Logo / Title */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 shadow-glow">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="h-6 w-6 text-white"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Sign in to your Slate workspace
          </p>
        </div>

        {/* Error message — inline, never redirect */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-error/40 bg-error/10 px-4 py-3 text-sm text-error"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          <FormField label="Email" id="login-email" required>
            {(fieldProps) => (
              <input
                {...fieldProps}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            )}
          </FormField>

          <FormField label="Password" id="login-password" required>
            {(fieldProps) => (
              <input
                {...fieldProps}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            )}
          </FormField>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loginMutation.isPending}
            disabled={!email || !password}
            className="mt-2 w-full"
          >
            Sign in
          </Button>
        </form>

        {/* Demo credentials hint */}
        <div className="mt-6 rounded-xl border border-border bg-surface-raised/50 px-4 py-3 text-center text-xs text-foreground-muted">
          <span className="font-medium text-foreground">Demo:</span>{' '}
          demo@slate.dev / password123
        </div>

        <p className="mt-6 text-center text-sm text-foreground-muted">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-medium text-primary-400 hover:text-primary-300 motion-safe:transition-colors"
          >
            Sign up
          </Link>
        </p>
      </Card>
    </div>
  );
}
