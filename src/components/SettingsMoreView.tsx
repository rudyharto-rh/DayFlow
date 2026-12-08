import React, { useEffect, useRef, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  AlertTriangle,
  ChevronRight,
  Cloud,
  CloudDownload,
  CloudUpload,
  Copy,
  Download,
  Fingerprint,
  Globe,
  Layers,
  Lock,
  LogOut,
  Moon,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Unlock,
  Upload,
  User,
  Wallet,
} from 'lucide-react';
import { ModuleConfig } from '../types/modules';
import { PERSONA_PRESETS } from '../data/initialData';
import {
  checkBiometricSupport,
  createPasswordSecurity,
  registerBiometricCredential,
  SecurityConfig,
  verifyPassword,
} from '../utils/security';
import { AppLang, DICTIONARY } from '../i18n/translations';
import {
  BACKUP_FILE_NAME,
  parseRangkaiBackupJson,
  RangkaiBackupPayload,
} from '../utils/backup';
import { DriveBackupFileMeta } from '../utils/googleDriveSync';
import { PWAInstallState } from '../hooks/usePWAInstall';
import { PWAInstallSection } from './PWAInstallPanel';
import { APP_NAME } from '../config/brand';

interface SettingsMoreViewProps {
  userName: string;
  onChangeUserName: (name: string) => void;
  activePresetId: string;
  modules: ModuleConfig[];
  theme: 'light' | 'dark';
  lang: AppLang;
  onToggleTheme: (next: 'light' | 'dark') => void;
  onToggleLang: (next: AppLang) => void;
  securityConfig: SecurityConfig | null;
  onUpdateSecurity: (next: SecurityConfig | null) => void;
  onLockNow: () => void;
  onOpenCustomizer: () => void;
  onOpenOnboarding?: () => void;
  onOpenFinance?: () => void;
  onApplyPreset: (presetId: string) => void;
  onResetWorkspace: () => void;
  completedTasksToday?: number;
  totalTasksToday?: number;
  topStreakDays?: number;
  onNotify?: (message: string) => void;
  // Backup & Google Drive Sync props
  googleUser: FirebaseUser | null;
  hasDriveToken: boolean;
  driveBackupMeta: DriveBackupFileMeta | null;
  onGoogleSignIn: () => Promise<string | null>;
  onGoogleSignOut: () => Promise<void>;
  onRefreshDriveMeta: () => Promise<DriveBackupFileMeta | null>;
  onUploadDriveBackup: (existingFileId?: string) => Promise<void>;
  onFetchDriveBackupForRestore: (fileId: string) => Promise<RangkaiBackupPayload>;
  onExportLocalJson: () => void;
  onApplyBackupPayload: (payload: RangkaiBackupPayload) => void;
  pwa: PWAInstallState;
  isOnline: boolean;
  isOfflineReady: boolean;
}

type PendingConfirmation =
  | {
      kind: 'drive_overwrite';
      fileId: string;
      message: string;
    }
  | {
      kind: 'drive_restore';
      payload: RangkaiBackupPayload;
      message: string;
    }
  | {
      kind: 'local_import';
      payload: RangkaiBackupPayload;
      message: string;
    }
  | {
      kind: 'reset_demo_step1';
      message: string;
    }
  | {
      kind: 'reset_demo_step2';
      message: string;
    };

function formatDateTime(iso: string, lang: AppLang): string {
  try {
    return new Date(iso).toLocaleString(lang === 'en' ? 'en-US' : 'id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export const SettingsMoreView: React.FC<SettingsMoreViewProps> = ({
  userName,
  onChangeUserName,
  activePresetId,
  modules,
  theme,
  lang,
  onToggleTheme,
  onToggleLang,
  securityConfig,
  onUpdateSecurity,
  onLockNow,
  onOpenCustomizer,
  onOpenOnboarding,
  onOpenFinance,
  onApplyPreset,
  onResetWorkspace,
  completedTasksToday = 0,
  totalTasksToday = 0,
  topStreakDays = 0,
  onNotify,
  googleUser,
  hasDriveToken,
  driveBackupMeta,
  onGoogleSignIn,
  onGoogleSignOut,
  onRefreshDriveMeta,
  onUploadDriveBackup,
  onFetchDriveBackupForRestore,
  onExportLocalJson,
  onApplyBackupPayload,
  pwa,
  isOnline,
  isOfflineReady,
}) => {
  const t = DICTIONARY[lang].settings;
  const sb = t.syncBackup;
  const presetMeta = DICTIONARY[lang].customizer.presetMeta;
  const activePreset = PERSONA_PRESETS.find((p) => p.id === activePresetId);
  const activePresetLabel = activePreset
    ? presetMeta[activePreset.id]?.name ?? activePreset.name
    : t.presetCustom;
  const enabledCount = modules.filter((m) => m.enabled).length;

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPasswordCheck, setCurrentPasswordCheck] = useState('');
  const [securityFeedback, setSecurityFeedback] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [biometricSupported, setBiometricSupported] = useState<boolean>(false);
  const [isBusy, setIsBusy] = useState(false);

  const [syncBusy, setSyncBusy] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmation | null>(null);
  const [shareFeedback, setShareFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    void checkBiometricSupport().then(setBiometricSupported);
  }, []);

  const shareUrl =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://app.dayflow.workspace';

  const copyTextSafe = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const el = document.createElement('textarea');
      el.value = text;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  };

  const handleCopyText = async (text: string) => {
    const ok = await copyTextSafe(text);
    if (ok) {
      setShareFeedback({ kind: 'ok', text: t.share.copiedToast });
      onNotify?.(t.share.copiedToast);
    } else {
      setShareFeedback({ kind: 'err', text: t.share.shareFailed });
    }
  };

  const handleNativeShare = async () => {
    const inviteMsg = t.share.inviteText(shareUrl);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: APP_NAME,
          text: inviteMsg,
          url: shareUrl,
        });
        setShareFeedback({ kind: 'ok', text: t.share.sharedToast });
        onNotify?.(t.share.sharedToast);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // Fallback to copying invite text
      }
    }
    await handleCopyText(inviteMsg);
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityFeedback(null);

    if (newPassword.length < 4) {
      setSecurityFeedback({ kind: 'err', text: t.feedback.minLen });
      return;
    }
    if (newPassword !== confirmPassword) {
      setSecurityFeedback({ kind: 'err', text: t.feedback.mismatch });
      return;
    }

    setIsBusy(true);
    try {
      if (securityConfig?.enabled) {
        const validCurrent = await verifyPassword(currentPasswordCheck, securityConfig);
        if (!validCurrent) {
          setSecurityFeedback({ kind: 'err', text: t.feedback.wrongOld });
          return;
        }
      }
      const created = await createPasswordSecurity(newPassword);
      const nextConfig: SecurityConfig = {
        ...created,
        biometricEnabled: securityConfig?.biometricEnabled ?? false,
        credentialIdBase64: securityConfig?.credentialIdBase64,
      };
      onUpdateSecurity(nextConfig);
      setNewPassword('');
      setConfirmPassword('');
      setCurrentPasswordCheck('');
      setSecurityFeedback({
        kind: 'ok',
        text: t.feedback.saved,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDisableLock = async () => {
    if (!securityConfig?.enabled) return;
    setSecurityFeedback(null);
    if (!currentPasswordCheck) {
      setSecurityFeedback({
        kind: 'err',
        text: t.feedback.needCurrentToDisable,
      });
      return;
    }
    setIsBusy(true);
    try {
      const valid = await verifyPassword(currentPasswordCheck, securityConfig);
      if (!valid) {
        setSecurityFeedback({ kind: 'err', text: t.feedback.wrongCurrent });
        return;
      }
      onUpdateSecurity(null);
      setCurrentPasswordCheck('');
      setSecurityFeedback({ kind: 'ok', text: t.feedback.disabled });
    } finally {
      setIsBusy(false);
    }
  };

  const handleToggleBiometric = async () => {
    if (!securityConfig?.enabled) {
      setSecurityFeedback({
        kind: 'err',
        text: t.feedback.needPasswordFirst,
      });
      return;
    }
    setSecurityFeedback(null);

    if (securityConfig.biometricEnabled) {
      onUpdateSecurity({
        ...securityConfig,
        biometricEnabled: false,
        credentialIdBase64: undefined,
      });
      setSecurityFeedback({ kind: 'ok', text: t.feedback.bioDisabled });
      return;
    }

    setIsBusy(true);
    try {
      const res = await registerBiometricCredential(userName);
      if (res.ok && res.credentialIdBase64) {
        onUpdateSecurity({
          ...securityConfig,
          biometricEnabled: true,
          credentialIdBase64: res.credentialIdBase64,
        });
        setSecurityFeedback({
          kind: 'ok',
          text: t.feedback.bioSuccess,
        });
      } else {
        setSecurityFeedback({
          kind: 'err',
          text: res.errorMessage ?? t.feedback.bioFail,
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleSignInClick = async () => {
    setSyncFeedback(null);
    setSyncBusy(true);
    try {
      const email = await onGoogleSignIn();
      setSyncFeedback({
        kind: 'ok',
        text: sb.statusSignedIn(email ?? 'Google'),
      });
    } catch {
      setSyncFeedback({ kind: 'err', text: sb.errAuthFailed });
    } finally {
      setSyncBusy(false);
    }
  };

  const handleSignOutClick = async () => {
    setSyncFeedback(null);
    setSyncBusy(true);
    try {
      await onGoogleSignOut();
      setSyncFeedback({ kind: 'ok', text: sb.statusSignedOut });
    } finally {
      setSyncBusy(false);
    }
  };

  const handleRefreshMetaClick = async () => {
    setSyncFeedback(null);
    setSyncBusy(true);
    try {
      await onRefreshDriveMeta();
    } catch (err) {
      setSyncFeedback({
        kind: 'err',
        text: err instanceof Error && err.message === 'TOKEN_EXPIRED' ? sb.errSessionExpired : sb.errDriveAction,
      });
    } finally {
      setSyncBusy(false);
    }
  };

  const handleBackupToDriveClick = async () => {
    setSyncFeedback(null);
    setSyncBusy(true);
    try {
      const latestMeta = await onRefreshDriveMeta();
      if (latestMeta) {
        setPendingConfirm({
          kind: 'drive_overwrite',
          fileId: latestMeta.id,
          message: sb.confirmDriveOverwrite(
            BACKUP_FILE_NAME,
            formatDateTime(latestMeta.modifiedTime, lang)
          ),
        });
      } else {
        await onUploadDriveBackup(undefined);
        setSyncFeedback({ kind: 'ok', text: sb.statusDriveSaved });
      }
    } catch (err) {
      setSyncFeedback({
        kind: 'err',
        text: err instanceof Error && err.message === 'TOKEN_EXPIRED' ? sb.errSessionExpired : sb.errDriveAction,
      });
    } finally {
      setSyncBusy(false);
    }
  };

  const handleRestoreFromDriveClick = async () => {
    setSyncFeedback(null);
    setSyncBusy(true);
    try {
      const latestMeta = driveBackupMeta ?? (await onRefreshDriveMeta());
      if (!latestMeta) {
        setSyncFeedback({ kind: 'err', text: sb.errNoDriveBackup });
        return;
      }
      const payload = await onFetchDriveBackupForRestore(latestMeta.id);
      setPendingConfirm({
        kind: 'drive_restore',
        payload,
        message: sb.confirmDriveRestore(
          formatDateTime(payload.exportedAt, lang),
          payload.workspace.tasks.length,
          payload.workspace.notes.length,
          payload.workspace.finance.transactions.length
        ),
      });
    } catch (err) {
      setSyncFeedback({
        kind: 'err',
        text: err instanceof Error && err.message === 'TOKEN_EXPIRED' ? sb.errSessionExpired : sb.errDriveAction,
      });
    } finally {
      setSyncBusy(false);
    }
  };

  const handleExportLocalClick = () => {
    onExportLocalJson();
    setSyncFeedback({ kind: 'ok', text: sb.statusExported });
  };

  const handleLocalFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSyncFeedback(null);

    try {
      const text = await file.text();
      const payload = parseRangkaiBackupJson(text);
      setPendingConfirm({
        kind: 'local_import',
        payload,
        message: sb.confirmLocalImport(
          formatDateTime(payload.exportedAt, lang),
          payload.workspace.tasks.length,
          payload.workspace.notes.length,
          payload.workspace.finance.transactions.length
        ),
      });
    } catch {
      setSyncFeedback({ kind: 'err', text: sb.errInvalidFile });
    }
  };

  const handleConfirmPending = async () => {
    if (!pendingConfirm) return;
    const action = pendingConfirm;

    if (action.kind === 'reset_demo_step1') {
      setPendingConfirm({
        kind: 'reset_demo_step2',
        message: sb.confirmResetStep2,
      });
      return;
    }

    setPendingConfirm(null);

    if (action.kind === 'drive_overwrite') {
      setSyncBusy(true);
      try {
        await onUploadDriveBackup(action.fileId);
        setSyncFeedback({ kind: 'ok', text: sb.statusDriveSaved });
      } catch (err) {
        setSyncFeedback({
          kind: 'err',
          text: err instanceof Error && err.message === 'TOKEN_EXPIRED' ? sb.errSessionExpired : sb.errDriveAction,
        });
      } finally {
        setSyncBusy(false);
      }
    } else if (action.kind === 'drive_restore') {
      onApplyBackupPayload(action.payload);
      setSyncFeedback({ kind: 'ok', text: sb.statusDriveRestored });
    } else if (action.kind === 'local_import') {
      onApplyBackupPayload(action.payload);
      setSyncFeedback({ kind: 'ok', text: sb.statusImported });
    } else if (action.kind === 'reset_demo_step2') {
      onResetWorkspace();
      setSyncFeedback({ kind: 'ok', text: sb.statusResetDone });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Profile & Workspace Card */}
      <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#C7A23A] text-[#1E1B18] flex items-center justify-center font-semibold text-base shrink-0">
            {userName.slice(0, 1).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <label
              htmlFor="workspace-username"
              className="block text-xs text-[#736B60] dark:text-[#A8A093]"
            >
              {t.usernameLabel}
            </label>
            <input
              id="workspace-username"
              type="text"
              value={userName}
              onChange={(e) => onChangeUserName(e.target.value)}
              className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6] bg-transparent border-b border-transparent focus:border-[#C7A23A] focus:outline-none w-full py-0.5"
            />
          </div>
          <User className="w-4 h-4 text-[#877E72] shrink-0" aria-hidden="true" />
        </div>
      </section>

      {/* Finance Workspace Quick Access (Always reachable even if hidden on Home) */}
      {onOpenFinance && (
        <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
          <button
            type="button"
            onClick={onOpenFinance}
            className="w-full p-5 flex items-center justify-between gap-4 hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#284B2A] text-white flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {t.financeShortcutTitle}
                </p>
                <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.financeShortcutSub}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#877E72] shrink-0" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Share & Refer Friends Card (Privacy-Safe) */}
      <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#C7A23A]/15 text-[#8D6F1B] dark:text-[#E3C15A] flex items-center justify-center shrink-0">
            <Share2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {t.share.title}
            </h3>
            <p className="text-xs text-[#736B60] dark:text-[#A8A093] mt-0.5 leading-relaxed">
              {t.share.sub}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleNativeShare}
            className="min-h-[38px] px-4 py-2 rounded-xl bg-[#284B2A] hover:bg-[#1F3C21] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.share.shareAppBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => handleCopyText(t.share.inviteText(shareUrl))}
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.share.copyInviteBtn}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              handleCopyText(
                t.share.progressText(
                  userName,
                  completedTasksToday,
                  totalTasksToday,
                  topStreakDays,
                  shareUrl
                )
              )
            }
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C7A23A]" aria-hidden="true" />
            <span>{t.share.copyProgressBtn}</span>
          </button>
        </div>

        {shareFeedback && (
          <p
            role="status"
            className={`text-xs font-medium ${
              shareFeedback.kind === 'ok'
                ? 'text-[#2A4D2E] dark:text-[#86C48B]'
                : 'text-[#B36352] dark:text-[#E3907E]'
            }`}
          >
            {shareFeedback.text}
          </p>
        )}
      </section>

      {/* Backup & Google Drive Sync Card */}
      <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#284B2A]/15 text-[#284B2A] dark:text-[#86C48B] flex items-center justify-center shrink-0">
            <Cloud className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
              {sb.sectionTitle}
            </h3>
            <p className="text-xs text-[#736B60] dark:text-[#A8A093] mt-0.5">{sb.sectionSub}</p>
          </div>
        </div>

        {/* Google Drive Sync Panel */}
        <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#ECE7DD] dark:border-[#342F28] p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {hasDriveToken && googleUser?.email
                  ? sb.connectedAs(googleUser.email)
                  : googleUser?.email
                    ? sb.reauthHint(googleUser.email)
                    : sb.notConnected}
              </p>
              {hasDriveToken && (
                <p className="text-[11px] text-[#736B60] dark:text-[#A8A093]">
                  {driveBackupMeta
                    ? sb.driveFound(formatDateTime(driveBackupMeta.modifiedTime, lang))
                    : sb.driveNotFound}
                </p>
              )}
            </div>

            {!hasDriveToken ? (
              <button
                type="button"
                disabled={syncBusy}
                onClick={handleSignInClick}
                className="gsi-material-button inline-flex items-center gap-2.5 h-10 px-4 rounded-xl bg-white dark:bg-[#1F1C18] hover:bg-[#F5F5F5] dark:hover:bg-[#2B2721] border border-[#747775]/40 dark:border-[#4A443C] text-[#1F1F1F] dark:text-[#F3EFE6] text-xs font-medium shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>{sb.signInGoogle}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={syncBusy}
                onClick={handleSignOutClick}
                className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#736B60] dark:text-[#A8A093] hover:text-[#B36352] dark:hover:text-[#E3907E] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sb.signOutGoogle}</span>
              </button>
            )}
          </div>

          {hasDriveToken && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={syncBusy}
                onClick={handleBackupToDriveClick}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-[#284B2A] hover:bg-[#1F3C21] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sb.backupToDrive}</span>
              </button>
              <button
                type="button"
                disabled={syncBusy}
                onClick={handleRestoreFromDriveClick}
                className="min-h-[38px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1F1C18] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <CloudDownload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sb.restoreFromDrive}</span>
              </button>
              <button
                type="button"
                disabled={syncBusy}
                onClick={handleRefreshMetaClick}
                aria-label={sb.refreshDrive}
                className="min-h-[38px] px-3 py-2 rounded-xl bg-white dark:bg-[#1F1C18] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#5C544B] dark:text-[#C9C1B4] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{sb.refreshDrive}</span>
              </button>
            </div>
          )}
        </div>

        {/* Local JSON Export & Import */}
        <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">{sb.localTitle}</p>
            <p className="text-[11px] text-[#736B60] dark:text-[#A8A093]">{sb.localSub}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportLocalClick}
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{sb.exportJson}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] border border-[#E6E1D6] dark:border-[#342F28] text-xs font-medium text-[#26211B] dark:text-[#F3EFE6] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{sb.importJson}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleLocalFileSelected}
              className="hidden"
            />
          </div>
        </div>

        {syncFeedback && (
          <p
            role="status"
            className={`text-xs font-medium ${
              syncFeedback.kind === 'ok'
                ? 'text-[#2A4D2E] dark:text-[#86C48B]'
                : 'text-[#B36352] dark:text-[#E3907E]'
            }`}
          >
            {syncFeedback.text}
          </p>
        )}
      </section>

      {/* Android & Web App (PWA) Installation & Offline Readiness */}
      <PWAInstallSection
        lang={lang}
        pwa={pwa}
        isOnline={isOnline}
        isOfflineReady={isOfflineReady}
      />

      {/* Language, Theme & Modular Preferences */}
      <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] divide-y divide-[#EFECE3] dark:divide-[#2D2923] overflow-hidden">
        {/* App Language Switcher */}
        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#56858C]/15 text-[#3F6970] dark:text-[#7BB0B8] flex items-center justify-center shrink-0">
              <Globe className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.languageTitle}
              </p>
              <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.languageSub}</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
            <button
              type="button"
              onClick={() => onToggleLang('id')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                lang === 'id'
                  ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                  : 'text-[#6D655A] dark:text-[#A8A093]'
              }`}
            >
              Indonesia
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                lang === 'en'
                  ? 'bg-white dark:bg-[#1F1C18] text-[#26211B] dark:text-[#F3EFE6] shadow-xs'
                  : 'text-[#6D655A] dark:text-[#A8A093]'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Theme Mode Switcher */}
        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#C7A23A]/15 text-[#8D6F1B] dark:text-[#E3C15A] flex items-center justify-center shrink-0">
              {theme === 'dark' ? (
                <Moon className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Sun className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.themeTitle}
              </p>
              <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.themeSub}</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#F2EFE7] dark:bg-[#2A2620] rounded-xl">
            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                theme === 'light'
                  ? 'bg-white text-[#26211B] shadow-xs'
                  : 'text-[#6D655A] dark:text-[#A8A093]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.light}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#1F1C18] text-[#F3EFE6] shadow-xs'
                  : 'text-[#6D655A] dark:text-[#A8A093]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.dark}</span>
            </button>
          </div>
        </div>

        {onOpenOnboarding && (
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="w-full p-5 flex items-center justify-between gap-4 hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#284B2A]/15 text-[#284B2A] dark:text-[#86C48B] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {t.onboardingBtnTitle}
                </p>
                <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.onboardingBtnSub}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#877E72] shrink-0" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={onOpenCustomizer}
          className="w-full p-5 flex items-center justify-between gap-4 hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.modulesTitle}
              </p>
              <p className="text-xs text-[#736B60] dark:text-[#A8A093] tabular-nums">
                {t.modulesSub(enabledCount, activePresetLabel)}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#877E72] shrink-0" aria-hidden="true" />
        </button>

        <div className="p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#56858C]/15 text-[#3F6970] dark:text-[#7BB0B8] flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.quickPresetTitle}
              </p>
              <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.quickPresetSub}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {PERSONA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  activePresetId === preset.id
                    ? 'bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] border-[#26211B] dark:border-[#E7E1D6]'
                    : 'bg-[#FAF8F4] dark:bg-[#26221D] text-[#5C544B] dark:text-[#C9C1B4] border-[#E6E1D6] dark:border-[#342F28] hover:bg-[#EFECE3] dark:hover:bg-[#302B24]'
                }`}
              >
                {presetMeta[preset.id]?.name ?? preset.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Security Lock (Password + Fingerprint) */}
      <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] p-5 md:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#284B2A]/15 text-[#284B2A] dark:text-[#86C48B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.securityTitle}
              </h3>
              <p className="text-xs text-[#736B60] dark:text-[#A8A093]">
                {securityConfig?.enabled ? t.securityActive : t.securityInactive}
              </p>
            </div>
          </div>

          {securityConfig?.enabled && (
            <button
              type="button"
              onClick={onLockNow}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#26211B] dark:bg-[#E7E1D6] text-white dark:text-[#1A1714] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.lockNow}</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSavePassword} className="space-y-3">
          {securityConfig?.enabled && (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                {t.currentPassword}
              </label>
              <input
                type="password"
                value={currentPasswordCheck}
                onChange={(e) => setCurrentPasswordCheck(e.target.value)}
                placeholder={t.currentPasswordPh}
                className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                {securityConfig?.enabled ? t.newPassword : t.createPassword}
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t.passwordPh}
                className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4]">
                {t.confirmPassword}
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t.confirmPasswordPh}
                className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] text-xs text-[#26211B] dark:text-[#F3EFE6]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={isBusy}
              className="min-h-[38px] px-4 py-2 rounded-xl bg-[#C7A23A] hover:bg-[#B89430] text-[#1E1B18] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {securityConfig?.enabled ? t.updatePassword : t.enablePassword}
            </button>

            {securityConfig?.enabled && (
              <button
                type="button"
                disabled={isBusy}
                onClick={handleDisableLock}
                className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] hover:bg-[#EFECE3] dark:hover:bg-[#302B24] text-xs font-medium text-[#B36352] dark:text-[#E3907E] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.disableLock}</span>
              </button>
            )}
          </div>
        </form>

        {/* Biometric / Fingerprint Section */}
        <div className="pt-4 border-t border-[#EFECE3] dark:border-[#2F2B25] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FAF8F4] dark:bg-[#26221D] border border-[#E6E1D6] dark:border-[#342F28] flex items-center justify-center text-[#C7A23A] shrink-0">
              <Fingerprint className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.biometricTitle}
              </p>
              <p className="text-[11px] text-[#736B60] dark:text-[#A8A093]">
                {biometricSupported ? t.biometricSupported : t.biometricUnsupported}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={handleToggleBiometric}
            className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              securityConfig?.biometricEnabled
                ? 'bg-[#2A4D2E] text-white border-[#2A4D2E]'
                : 'bg-[#FAF8F4] dark:bg-[#26221D] text-[#26211B] dark:text-[#F3EFE6] border-[#E6E1D6] dark:border-[#342F28] hover:bg-[#EFECE3] dark:hover:bg-[#302B24]'
            }`}
          >
            {securityConfig?.biometricEnabled ? t.biometricActive : t.biometricRegister}
          </button>
        </div>

        {securityFeedback && (
          <p
            role="status"
            className={`text-xs font-medium ${
              securityFeedback.kind === 'ok'
                ? 'text-[#2A4D2E] dark:text-[#86C48B]'
                : 'text-[#B36352] dark:text-[#E3907E]'
            }`}
          >
            {securityFeedback.text}
          </p>
        )}
      </section>

      {/* Reset Demo Data (2-step Yes verification to empty everything) */}
      <section className="rounded-3xl bg-white dark:bg-[#1F1C18] border border-[#E6E1D6] dark:border-[#2F2B25] overflow-hidden">
        <button
          type="button"
          onClick={() =>
            setPendingConfirm({
              kind: 'reset_demo_step1',
              message: sb.confirmResetStep1,
            })
          }
          className="w-full p-5 flex items-center justify-between gap-4 hover:bg-[#FAF8F4] dark:hover:bg-[#26221D] transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#B36352]/15 text-[#944A3B] dark:text-[#E3907E] flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                {t.resetTitle}
              </p>
              <p className="text-xs text-[#736B60] dark:text-[#A8A093]">{t.resetSub}</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#877E72] shrink-0" aria-hidden="true" />
        </button>
      </section>

      {/* Explicit Confirmation Modal for Mutating / Overwriting Operations */}
      {pendingConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            pendingConfirm.kind === 'reset_demo_step1'
              ? sb.confirmResetStep1Title
              : pendingConfirm.kind === 'reset_demo_step2'
                ? sb.confirmResetStep2Title
                : sb.confirmTitle
          }
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#1F1C18] w-full max-w-md rounded-3xl border border-[#E6E1D6] dark:border-[#2F2B25] p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  pendingConfirm.kind === 'reset_demo_step2'
                    ? 'bg-[#B36352]/15 text-[#B36352] dark:text-[#E3907E]'
                    : 'bg-[#C7A23A]/15 text-[#8D6F1B] dark:text-[#E3C15A]'
                }`}
              >
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-semibold text-[#26211B] dark:text-[#F3EFE6]">
                  {pendingConfirm.kind === 'reset_demo_step1'
                    ? sb.confirmResetStep1Title
                    : pendingConfirm.kind === 'reset_demo_step2'
                      ? sb.confirmResetStep2Title
                      : sb.confirmTitle}
                </h4>
                <p className="text-xs text-[#5C544B] dark:text-[#C9C1B4] leading-relaxed">
                  {pendingConfirm.message}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                className="min-h-[38px] px-4 py-2 rounded-xl text-xs font-medium text-[#5C544B] dark:text-[#C9C1B4] hover:bg-[#EFECE3] dark:hover:bg-[#2A2620] cursor-pointer"
              >
                {sb.cancelBtn}
              </button>
              <button
                type="button"
                onClick={handleConfirmPending}
                className={`min-h-[38px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  pendingConfirm.kind === 'reset_demo_step2'
                    ? 'bg-[#B36352] hover:bg-[#9B5141] text-white'
                    : 'bg-[#26211B] dark:bg-[#E7E1D6] hover:bg-[#3A332B] dark:hover:bg-[#F5F1E8] text-white dark:text-[#1A1714]'
                }`}
              >
                {pendingConfirm.kind === 'reset_demo_step1'
                  ? sb.confirmResetStep1Yes
                  : pendingConfirm.kind === 'reset_demo_step2'
                    ? sb.confirmResetStep2Yes
                    : sb.confirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
