import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FieldError } from '../components/FieldError';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/auth.service';
import {
  extractApiValidationErrors,
  validateEmail,
  validateLoginPassword,
} from '../utils/formValidation';
import { Link2, Lock, Mail } from 'lucide-react';

type LoginField = 'email' | 'password';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<LoginField, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<LoginField, boolean>>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginState } = useAuth();
  const navigate = useNavigate();

  const validateField = (field: LoginField, value: string): string => {
    const err =
      field === 'email' ? validateEmail(value) : validateLoginPassword(value);
    return err || '';
  };

  const handleBlur = (field: LoginField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const value = field === 'email' ? email : password;
    setFieldErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handleChange = (field: LoginField, value: string) => {
    if (field === 'email') {
      setEmail(value);
    } else {
      setPassword(value);
    }
    if (error) setError('');
    if (touched[field] || fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const nextErrors: Partial<Record<LoginField, string>> = {
      email: validateField('email', email),
      password: validateField('password', password),
    };
    setTouched({ email: true, password: true });
    setFieldErrors(nextErrors);

    if (nextErrors.email || nextErrors.password) {
      return;
    }

    setLoading(true);

    try {
      const res = await authService.login(email.trim(), password);
      loginState(res.user, res.accessToken);
      navigate('/dashboard');
    } catch (err: any) {
      const parsed = extractApiValidationErrors(err, 'Invalid credentials. Please try again.');
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
      }
      if (parsed.formError) {
        setError(parsed.formError);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 border border-slate-200">
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-full bg-blue-50 text-blue-600 mb-3">
            <Link2 className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Welcome Back</h1>
          <p className="text-sm text-slate-500 mt-1">Sign in to manage your shortened URLs</p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Email Address
            </label>
            <FieldError id="login-email-error" message={fieldErrors.email} />
            <div className="relative">
              <Mail
                className={`absolute left-3 top-3 h-5 w-5 ${
                  fieldErrors.email ? 'text-red-400' : 'text-slate-400'
                }`}
              />
              <input
                id="login-email"
                type="text"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                placeholder="john@example.com"
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  fieldErrors.email
                    ? 'border-red-400 bg-red-50/40 focus:ring-red-500'
                    : 'border-slate-300 bg-slate-50 focus:ring-blue-500 focus:bg-white'
                }`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Password
            </label>
            <FieldError id="login-password-error" message={fieldErrors.password} />
            <div className="relative">
              <Lock
                className={`absolute left-3 top-3 h-5 w-5 ${
                  fieldErrors.password ? 'text-red-400' : 'text-slate-400'
                }`}
              />
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => handleChange('password', e.target.value)}
                onBlur={() => handleBlur('password')}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                placeholder="••••••••"
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  fieldErrors.password
                    ? 'border-red-400 bg-red-50/40 focus:ring-red-500'
                    : 'border-slate-300 bg-slate-50 focus:ring-blue-500 focus:bg-white'
                }`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-blue-600 font-semibold hover:underline">
            Register now
          </Link>
        </p>
      </div>
    </div>
  );
};
