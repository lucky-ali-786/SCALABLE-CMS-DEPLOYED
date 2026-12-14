import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { WarningCircle, ArrowClockwise, EnvelopeSimple } from '@phosphor-icons/react';
import { registerUser, getCurrentUser } from '../../appwrite/auth.js';
import { login as loginAction } from '../store/authSlice.js';
import { parseOtpPaste } from '../utils/editorialUtils.js';
import Button from './Button.jsx';
import Logo from './Logo.jsx';

const VerifyOtp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(30);
  const inputRefs = useRef([]);

  const pendingEmail = sessionStorage.getItem('pendingSignupEmail') || 'your email';

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleOtpChange = (index, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = clean;
    setOtp(next);
    setError('');
    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text');
    const digits = parseOtpPaste(pasted, 6);
    setOtp(digits);
    setError('');
    const filledCount = digits.filter(Boolean).length;
    const targetIdx = Math.min(Math.max(filledCount - 1, 0), 5);
    inputRefs.current[targetIdx]?.focus();
  };

  const handleResend = () => {
    if (cooldown > 0) return;
    setCooldown(30);
    setInfo('Return to sign up if you need a fresh verification code.');
  };

  const verifyOtp = async (e) => {
    e?.preventDefault();
    setError('');
    setInfo('');

    if (otp.some((digit) => !digit)) {
      setError('Enter all 6 digits from your verification email.');
      return;
    }

    setIsLoading(true);
    try {
      const verificationToken = sessionStorage.getItem('verificationToken');
      if (!verificationToken) {
        setError('Your verification session expired. Please sign up again.');
        setIsLoading(false);
        return;
      }

      const result = await registerUser({
        verificationToken,
        otp: otp.join(''),
      });

      if (!result.success) {
        setError(result.message);
        setIsLoading(false);
        return;
      }

      const user = await getCurrentUser();
      if (user?.success) {
        dispatch(loginAction(user.data));
        sessionStorage.removeItem('verificationToken');
        sessionStorage.removeItem('pendingSignupEmail');
        navigate('/');
      } else {
        setError('Account verified. Please sign in to continue.');
      }
    } catch {
      setError('Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full flex items-center justify-center bg-[#0A0A0C] px-4 py-12">
      <div className="w-full max-w-[420px]">
        <div className="bg-[#121216] border border-[#222228] rounded-2xl p-7 sm:p-8">
          <div className="mb-6">
            <Link to="/" className="inline-block mb-5">
              <Logo size="md" />
            </Link>
            <div className="w-10 h-10 rounded-xl bg-[#0A0A0C] border border-[#222228] flex items-center justify-center text-[#E85D3F] mb-4">
              <EnvelopeSimple size={20} />
            </div>
            <h1 className="font-serif-display text-3xl text-[#F4F4F5] mb-1.5">
              Verify your email
            </h1>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Enter the 6-digit code sent to{' '}
              <span className="text-[#F4F4F5] font-medium">{pendingEmail}</span>.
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

          {info && (
            <p className="mb-4 text-xs text-[#A1A1AA]">{info}</p>
          )}

          <form onSubmit={verifyOtp}>
            {/* Segmented 6-box monospace OTP input */}
            <div
              className="grid grid-cols-6 gap-2 sm:gap-2.5 mb-6"
              aria-label="6-digit verification code"
            >
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  value={digit}
                  aria-label={`Digit ${index + 1}`}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className="h-12 sm:h-13 w-full text-center font-mono text-lg font-medium tabular-nums bg-[#0A0A0C] border border-[#222228] focus:border-[#E85D3F] rounded-lg text-[#F4F4F5] focus:outline-none transition-colors"
                />
              ))}
            </div>

            <Button
              type="submit"
              disabled={isLoading || otp.some((d) => !d)}
              className="w-full h-11"
            >
              {isLoading ? 'Verifying…' : 'Verify & Continue'}
            </Button>
          </form>

          {/* Resend Cooldown */}
          <div className="mt-5 pt-5 border-t border-[#222228] flex items-center justify-between text-xs">
            <span className="text-[#71717A]">Didn&rsquo;t receive a code?</span>
            {cooldown > 0 ? (
              <span className="font-mono text-[#71717A] tabular-nums">
                Resend in {cooldown}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="inline-flex items-center gap-1.5 text-[#F4F4F5] hover:text-[#E85D3F] font-medium transition-colors"
              >
                <ArrowClockwise size={13} />
                <span>Resend code</span>
              </button>
            )}
          </div>

          <p className="mt-5 text-center text-xs text-[#A1A1AA]">
            <Link to="/signup" className="hover:text-[#F4F4F5] transition-colors">
              Back to Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
