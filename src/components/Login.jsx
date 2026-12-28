import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { GoogleOAuthProvider } from '@react-oauth/google';
import TurnstileWidget from './TurnstileWidget.jsx';
import { WarningCircle } from '@phosphor-icons/react';
import { loginUser, getCurrentUser } from '../../appwrite/auth.js';
import { login as loginAction } from '../store/authSlice.js';
import { useTheme } from '../context/useTheme.js';
import { isValidEmail } from '../utils/editorialUtils.js';
import Button from './Button.jsx';
import Input from './Input.jsx';
import Logo from './Logo.jsx';
import GoogleLogin from './Google.jsx';

const GoogleWrapper = () => (
  <GoogleOAuthProvider clientId="398861674382-2lpmnpq7keapc96ud4qcnjrt9rls1taa.apps.googleusercontent.com">
    <GoogleLogin />
  </GoogleOAuthProvider>
);

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const turnstileRef = useRef(null);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim();
  const [error, setError] = useState('');
  const [turnstileError, setTurnstileError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');

  useEffect(() => {
    setCaptchaToken('');
    setTurnstileError('');
  }, [theme]);

  const resetTurnstile = useCallback(() => {
    setCaptchaToken('');
    turnstileRef.current?.reset();
  }, []);

  const handleTurnstileVerify = useCallback((token) => {
    setCaptchaToken(token);
    setTurnstileError('');
  }, []);

  const handleTurnstileExpire = useCallback(() => {
    setCaptchaToken('');
  }, []);

  const handleTurnstileError = useCallback((errorCode) => {
    setCaptchaToken('');
    const suffix = errorCode ? ` (${errorCode})` : '';
    setTurnstileError(`Verification check failed${suffix}. Please retry.`);
  }, []);

  const handleTurnstileTimeout = useCallback(() => {
    setCaptchaToken('');
    setTurnstileError('Verification check timed out. Please retry.');
  }, []);

  const loginHandler = async (data) => {
    setError('');

    if (!turnstileSiteKey || !captchaToken) {
      setError('Please complete the verification check before signing in.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginUser({
        email: data.email.trim(),
        password: data.password,
        captchaToken,
      });

      if (!result.success) {
        setError(result.message);
        resetTurnstile();
        setIsLoading(false);
        return;
      }

      const me = await getCurrentUser({ force: true });
      if (me.success) {
        dispatch(loginAction(me.data));
        navigate('/');
      } else {
        setError(me.message || 'Unable to load your profile. Please try again.');
        resetTurnstile();
        setIsLoading(false);
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Login failed');
      resetTurnstile();
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full flex items-center justify-center bg-[#0A0A0C] px-3 sm:px-4 py-8 sm:py-12">
      <div className="w-full max-w-[420px]">
        <div className="bg-[#121216] border border-[#222228] rounded-2xl p-5 sm:p-8">
          <div className="mb-6">
            <Link to="/" className="inline-block mb-5">
              <Logo size="md" />
            </Link>
            <h1 className="font-serif-display text-3xl text-[#F4F4F5] mb-1.5">
              Welcome back
            </h1>
            <p className="text-sm text-[#A1A1AA]">
              Sign in to publish stories, join discussions, and manage your drafts.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 flex items-start gap-2.5"
            >
              <WarningCircle size={18} weight="fill" className="text-[#EF4444] shrink-0 mt-0.5" />
              <p className="text-xs text-[#EF4444] leading-relaxed">{error}</p>
            </div>
          )}

          <div className="mb-5">
            <GoogleWrapper />
          </div>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-[#222228]" />
            <span className="font-mono text-[11px] text-[#71717A]">or continue with email</span>
            <div className="flex-1 h-px bg-[#222228]" />
          </div>

          <form onSubmit={handleSubmit(loginHandler)} noValidate className="space-y-4">
            <Input
              label="Email address"
              placeholder="name@publication.com"
              type="email"
              {...register('email', {
                required: 'Email address is required',
                validate: {
                  matchPattern: (value) =>
                    isValidEmail(value) || 'Enter a valid email address',
                },
              })}
              error={errors.email?.message}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters',
                },
              })}
              error={errors.password?.message}
            />

            <div className="flex flex-col items-center gap-2 pt-1 max-w-full overflow-hidden">
              {turnstileSiteKey ? (
                <>
                  <div className="max-[380px]:scale-[0.9] max-[380px]:origin-center">
                    <TurnstileWidget
                      ref={turnstileRef}
                      siteKey={turnstileSiteKey}
                      theme={theme}
                      onVerify={handleTurnstileVerify}
                      onExpire={handleTurnstileExpire}
                      onError={handleTurnstileError}
                      onTimeout={handleTurnstileTimeout}
                    />
                  </div>
                  {turnstileError && (
                    <p role="alert" className="text-[11px] text-[#EF4444] text-center">
                      {turnstileError}
                    </p>
                  )}
                </>
              ) : (
                <div
                  role="alert"
                  className="w-full p-3 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 flex items-start gap-2.5"
                >
                  <WarningCircle size={16} weight="fill" className="text-[#EF4444] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#EF4444] leading-relaxed">
                    Verification check is currently unavailable. Please try again later.
                  </p>
                </div>
              )}
            </div>

            <Button
              type="submit"
              disabled={isLoading || !turnstileSiteKey || !captchaToken}
              className="w-full h-11"
            >
              {isLoading ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-[#A1A1AA]">
            New to Nexus?{' '}
            <Link
              to="/signup"
              className="text-[#F4F4F5] hover:text-[#E85D3F] font-medium transition-colors"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export { Login };
