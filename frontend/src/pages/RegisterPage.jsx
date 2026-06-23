import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import clsx from 'clsx';
import { register } from '../api/auth';
import useAuthStore from '../stores/authStore';
import { FormField } from '../components/ui/FormField';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

/**
 * Register page — same centered-card design as LoginPage.
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [theme, setTheme] = useState('dark');

  const registerMutation = useMutation({
    mutationFn: register,
    onSuccess: (data) => {
      setAuth(data.token, data.user);
      navigate('/', { replace: true });
    },
  });

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      registerMutation.mutate({ name, email, password, theme });
    },
    [name, email, password, theme, registerMutation],
  );

  const errorMessage =
    registerMutation.isError
      ? registerMutation.error?.response?.data?.detail ||
        registerMutation.error?.response?.data?.message ||
        registerMutation.error?.message ||
        'Registration failed. Please try again.'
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
          <h1 className="text-2xl font-bold text-foreground">Create your account</h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Start building your knowledge graph
          </p>
        </div>

        {/* Error message — inline */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-error/40 bg-error/10 px-4 py-3 text-sm text-error"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          <FormField label="Name" id="register-name" required>
            {(fieldProps) => (
              <input
                {...fieldProps}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
                required
              />
            )}
          </FormField>

          <FormField label="Email" id="register-email" required>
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

          <FormField label="Password" id="register-password" required>
            {(fieldProps) => (
              <input
                {...fieldProps}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
                required
              />
            )}
          </FormField>

          {/* Theme selector */}
          <FormField label="Preferred theme" id="register-theme">
            {(fieldProps) => (
              <select
                {...fieldProps}
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            )}
          </FormField>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={registerMutation.isPending}
            disabled={!name || !email || !password}
            className="mt-2 w-full"
          >
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-foreground-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-primary-400 hover:text-primary-300 motion-safe:transition-colors"
          >
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}
