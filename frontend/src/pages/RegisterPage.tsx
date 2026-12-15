import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FieldError } from '../components/FieldError';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/auth.service';
import {
  extractApiValidationErrors,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validateRegisterPassword,
} from '../utils/formValidation';
import { Link2, Lock, Mail, User as UserIcon } from 'lucide-react';

type RegisterField = 'name' | 'email' | 'password' | 'confirmPassword';

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<RegisterField, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<RegisterField, boolean>>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginState } = useAuth();
  const navigate = useNavigate();

  const validateField = (
    field: RegisterField,
    values: { name: string; email: string; password: string; confirmPassword: string },
  ): string => {
    switch (field) {
      case 'name':
        return validateFullName(values.name) || '';
      case 'email':
        return validateEmail(values.email) || '';
      case 'password':
        return validateRegisterPassword(values.password) || '';
      case 'confirmPassword':
        return validateConfirmPassword(values.password, values.confirmPassword) || '';
    }
  };

  const handleBlur = (field: RegisterField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const values = { name, email, password, confirmPassword };
    setFieldErrors((prev) => ({ ...prev, [field]: validateField(field, values) }));
  };

  const handleChange = (field: RegisterField, value: string) => {
    const nextValues = { name, email, password, confirmPassword, [field]: value };

    if (field === 'name') setName(value);
    if (field === 'email') setEmail(value);
    if (field === 'password') setPassword(value);
    if (field === 'confirmPassword') setConfirmPassword(value);
    if (error) setError('');

    setFieldErrors((prev) => {
      const updated = { ...prev };
      if (touched[field] || prev[field]) {
        updated[field] = validateField(field, nextValues);
      }
      if (field === 'password' && (touched.confirmPassword || prev.confirmPassword)) {
        updated.confirmPassword = validateField('confirmPassword', nextValues);
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const values = { name, email, password, confirmPassword };
    const nextErrors: Partial<Record<RegisterField, string>> = {
      name: validateField('name', values),
      email: validateField('email', values),
      password: validateField('password', values),
      confirmPassword: validateField('confirmPassword', values),
    };
    setTouched({ name: true, email: true, password: true, confirmPassword: true });
    setFieldErrors(nextErrors);

    if (
      nextErrors.name ||
      nextErrors.email ||
      nextErrors.password ||
      nextErrors.confirmPassword
    ) {
      return;
    }

    setLoading(true);

    try {
      const res = await authService.register(name.trim(), email.trim(), password);
      loginState(res.user, res.accessToken);
      navigate('/dashboard');
    } catch (err: any) {
      const parsed = extractApiValidationErrors(err, 'Registration failed. Please try again.');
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
          <h1 className="text-2xl font-bold text-slate-800">Create Account</h1>
          <p className="text-sm text-slate-500 mt-1">Start shortening and tracking your URLs</p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="register-name"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Full Name
            </label>
            <FieldError id="register-name-error" message={fieldErrors.name} />
            <div className="relative">
              <UserIcon
                className={`absolute left-3 top-3 h-5 w-5 ${
                  fieldErrors.name ? 'text-red-400' : 'text-slate-400'
                }`}
              />
              <input
                id="register-name"
                type="text"
                value={name}
                onChange={(e) => handleChange('name', e.target.value)}
                onBlur={() => handleBlur('name')}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
                placeholder="John Doe"
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  fieldErrors.name
                    ? 'border-red-400 bg-red-50/40 focus:ring-red-500'
                    : 'border-slate-300 bg-slate-50 focus:ring-blue-500 focus:bg-white'
                }`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Email Address
            </label>
            <FieldError id="register-email-error" message={fieldErrors.email} />
            <div className="relative">
              <Mail
                className={`absolute left-3 top-3 h-5 w-5 ${
                  fieldErrors.email ? 'text-red-400' : 'text-slate-400'
                }`}
              />
              <input
                id="register-email"
                type="text"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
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
              htmlFor="register-password"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Password
            </label>
            <FieldError id="register-password-error" message={fieldErrors.password} />
            <div className="relative">
              <Lock
                className={`absolute left-3 top-3 h-5 w-5 ${
                  fieldErrors.password ? 'text-red-400' : 'text-slate-400'
                }`}
              />
              <input
                id="register-password"
                type="password"
                value={password}
                onChange={(e) => handleChange('password', e.target.value)}
                onBlur={() => handleBlur('password')}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'register-password-error' : undefined}
                placeholder="••••••••"
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  fieldErrors.password
                    ? 'border-red-400 bg-red-50/40 focus:ring-red-500'
                    : 'border-slate-300 bg-slate-50 focus:ring-blue-500 focus:bg-white'
                }`}
              />
            </div>
            <p className="mt-1 text-xs text-slate-400">
              At least 8 characters with uppercase, lowercase, and a number.
            </p>
          </div>

          <div>
            <label
              htmlFor="register-confirm-password"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Confirm Password
            </label>
            <FieldError
              id="register-confirm-password-error"
              message={fieldErrors.confirmPassword}
            />
            <div className="relative">
              <Lock
                className={`absolute left-3 top-3 h-5 w-5 ${
                  fieldErrors.confirmPassword ? 'text-red-400' : 'text-slate-400'
                }`}
              />
              <input
                id="register-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                onBlur={() => handleBlur('confirmPassword')}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                aria-describedby={
                  fieldErrors.confirmPassword ? 'register-confirm-password-error' : undefined
                }
                placeholder="••••••••"
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  fieldErrors.confirmPassword
                    ? 'border-red-400 bg-red-50/40 focus:ring-red-500'
                    : 'border-slate-300 bg-slate-50 focus:ring-blue-500 focus:bg-white'
                }`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition disabled:opacity-50 mt-2"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
