import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Fingerprint, Lock } from 'lucide-react';
import {
  SecurityConfig,
  verifyBiometricCredential,
  verifyPassword,
} from '../utils/security';
import { AppLang, DICTIONARY } from '../i18n/translations';

interface AppLockScreenProps {
  userName: string;
  lang: AppLang;
  securityConfig: SecurityConfig;
  onUnlock: () => void;
}

export const AppLockScreen: React.FC<AppLockScreenProps> = ({
  userName,
  lang,
  securityConfig,
  onUnlock,
}) => {
  const t = DICTIONARY[lang].lockScreen;
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  useEffect(() => {
    if (!lockedUntil) {
      setCooldownLeft(0);
      return;
    }
    const tick = () => {
      const remaining = Math.ceil((lockedUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockedUntil(null);
        setFailedAttempts(0);
        setCooldownLeft(0);
      } else {
        setCooldownLeft(remaining);
      }
    };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [lockedUntil]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldownLeft > 0 || !password) return;
    setIsVerifying(true);
    setErrorMsg('');

    try {
      const valid = await verifyPassword(password, securityConfig);
      if (valid) {
        setPassword('');
        setFailedAttempts(0);
        onUnlock();
      } else {
        const nextFailed = failedAttempts + 1;
        setFailedAttempts(nextFailed);
        if (nextFailed >= 5) {
          setLockedUntil(Date.now() + 15000);
          setErrorMsg(t.tooManyAttempts);
        } else {
          setErrorMsg(t.wrongPassword);
        }
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleBiometricUnlock = async () => {
    if (!securityConfig.biometricEnabled || !securityConfig.credentialIdBase64) return;
    setErrorMsg('');
    setIsVerifying(true);
    try {
      const res = await verifyBiometricCredential(securityConfig.credentialIdBase64);
      if (res.ok) {
        onUnlock();
      } else {
        setErrorMsg(res.errorMessage ?? t.bioFailed);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F3EC] dark:bg-[#151310] text-[#26211B] dark:text-[#F3EFE6] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#284B2A] text-white flex items-center justify-center">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#26211B] dark:text-[#F3EFE6]">
            {t.title}
          </h1>
          <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.subtitle(userName)}</p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="unlock-password"
              className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]"
            >
              {t.passwordLabel}
            </label>
            <div className="relative">
              <input
                id="unlock-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoFocus
                disabled={cooldownLeft > 0}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPh}
                className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-sm text-[#26211B] dark:text-[#F3EFE6] focus:outline-none focus:border-[#26211B] dark:focus:border-[#C7A23A] disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide' : 'Show'}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#736B60] dark:text-[#A8A093] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs text-[#B36352] dark:text-[#E3907E] font-medium">
              {cooldownLeft > 0 ? `${errorMsg} (${cooldownLeft}s)` : errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={isVerifying || cooldownLeft > 0}
            className="w-full h-11 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] hover:bg-[#3A332B] dark:hover:bg-[#F5F1E8] text-white dark:text-[#1A1714] text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {cooldownLeft > 0
              ? t.waitSeconds(cooldownLeft)
              : isVerifying
                ? t.checking
                : t.unlockBtn}
          </button>
        </form>

        {securityConfig.biometricEnabled && securityConfig.credentialIdBase64 && (
          <div className="pt-2 border-t border-[#EFECE3] dark:border-[#2F2B25]">
            <button
              type="button"
              onClick={handleBiometricUnlock}
              disabled={isVerifying}
              className="w-full h-11 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Fingerprint className="w-4 h-4 text-[#C7A23A]" aria-hidden="true" />
              <span>{t.biometricBtn}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
