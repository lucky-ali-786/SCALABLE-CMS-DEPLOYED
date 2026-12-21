import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { GoogleOAuthProvider } from '@react-oauth/google';
import TurnstileWidget from './TurnstileWidget.jsx';
import { WarningCircle } from '@phosphor-icons/react';
import { sendotp } from '../../appwrite/auth.js';
import { useTheme } from '../context/ThemeContext.jsx';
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

const Signup = () => {
  const { theme } = useTheme();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const navigate = useNavigate();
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

  const signup = async (data) => {
    setError('');

    if (!turnstileSiteKey || !captchaToken) {
      setError('Please complete the verification check to continue.');
      return;
    }

    setIsLoading(true);
    try {
      const trimmedEmail = data.email.trim();
      const otpResponse = await sendotp({
        name: data.name.trim(),
        email: trimmedEmail,
        password: data.password,
        captchaToken,
      });

      if (!otpResponse.success) {
        setError(otpResponse.message);
        resetTurnstile();
        setIsLoading(false);
        return;
      }

      sessionStorage.setItem('verificationToken', otpResponse.verificationToken.data);
      sessionStorage.setItem('pendingSignupEmail', trimmedEmail);
      setIsLoading(false);
      navigate('/verify-otp');
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to send OTP');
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
              Create your account
            </h1>
            <p className="text-sm text-[#A1A1AA]">
              Start writing independently and join thoughtful reader discussions.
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
            <span className="font-mono text-[11px] text-[#71717A]">or sign up with email</span>
            <div className="flex-1 h-px bg-[#222228]" />
          </div>

          <form onSubmit={handleSubmit(signup)} noValidate className="space-y-4">
            <Input
              label="Full name"
              placeholder="Claire Halvorsen"
              {...register('name', {
                required: 'Full name is required',
                minLength: {
                  value: 2,
                  message: 'Name must be at least 2 characters',
                },
              })}
              error={errors.name?.message}
            />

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
              placeholder="At least 6 characters"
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
              {isLoading ? 'Sending code…' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-[#A1A1AA]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-[#F4F4F5] hover:text-[#E85D3F] font-medium transition-colors"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
