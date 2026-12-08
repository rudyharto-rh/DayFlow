import { APP_NAME, APP_SLUG } from '../config/brand';

export interface SecurityConfig {
  enabled: boolean;
  saltBase64: string;
  passwordHashBase64: string;
  biometricEnabled: boolean;
  credentialIdBase64?: string;
}

const SECURITY_STORAGE_KEY = 'rangkai_security_config_v1';

function bufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function derivePasswordHash(password: string, salt: Uint8Array): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const saltBuffer = new Uint8Array(salt).buffer;
  const bits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bufferToBase64(bits);
}

export async function createPasswordSecurity(password: string): Promise<SecurityConfig> {
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const passwordHashBase64 = await derivePasswordHash(password, salt);
  return {
    enabled: true,
    saltBase64: bufferToBase64(salt),
    passwordHashBase64,
    biometricEnabled: false,
  };
}

export async function verifyPassword(password: string, config: SecurityConfig): Promise<boolean> {
  if (!config.saltBase64 || !config.passwordHashBase64) return false;
  const salt = base64ToUint8Array(config.saltBase64);
  const candidate = await derivePasswordHash(password, salt);
  if (candidate.length !== config.passwordHashBase64.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i += 1) {
    diff |= candidate.charCodeAt(i) ^ config.passwordHashBase64.charCodeAt(i);
  }
  return diff === 0;
}

export function loadSecurityConfig(): SecurityConfig | null {
  try {
    const raw = window.localStorage.getItem(SECURITY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SecurityConfig;
    if (!parsed || typeof parsed.enabled !== 'boolean') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSecurityConfig(config: SecurityConfig | null): void {
  try {
    if (!config) {
      window.localStorage.removeItem(SECURITY_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SECURITY_STORAGE_KEY, JSON.stringify(config));
    }
  } catch {
    // Ignore storage errors
  }
}

export async function checkBiometricSupport(): Promise<boolean> {
  if (typeof window === 'undefined' || !window.PublicKeyCredential) {
    return false;
  }
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export async function registerBiometricCredential(userName: string): Promise<{
  ok: boolean;
  credentialIdBase64?: string;
  errorMessage?: string;
}> {
  if (typeof window === 'undefined' || !navigator.credentials || !window.PublicKeyCredential) {
    return {
      ok: false,
      errorMessage: 'Perangkat atau peramban ini belum mendukung kunci biometrik / sidik jari.',
    };
  }

  try {
    const challenge = window.crypto.getRandomValues(new Uint8Array(32));
    const userId = window.crypto.getRandomValues(new Uint8Array(16));

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: APP_NAME,
        },
        user: {
          id: userId,
          name: userName || `pengguna-${APP_SLUG}`,
          displayName: userName || `Pengguna ${APP_NAME}`,
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' },
          { alg: -257, type: 'public-key' },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      return { ok: false, errorMessage: 'Pendaftaran sidik jari dibatalkan.' };
    }

    return {
      ok: true,
      credentialIdBase64: bufferToBase64(credential.rawId),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (message.toLowerCase().includes('publickey-credentials') || message.toLowerCase().includes('permissions policy')) {
      return {
        ok: false,
        errorMessage:
          'Sensor sidik jari dibatasi di tampilan pratinjau (iframe). Buka tautan aplikasi di tab penuh atau Chrome Android untuk mendaftarkan sidik jari.',
      };
    }
    return {
      ok: false,
      errorMessage:
        'Tidak dapat mengakses sensor sidik jari di peramban ini. Gunakan password sebagai kunci utama.',
    };
  }
}

export async function verifyBiometricCredential(credentialIdBase64: string): Promise<{
  ok: boolean;
  errorMessage?: string;
}> {
  if (typeof window === 'undefined' || !navigator.credentials || !window.PublicKeyCredential) {
    return {
      ok: false,
      errorMessage: 'Biometrik tidak tersedia di peramban ini.',
    };
  }

  try {
    const challenge = window.crypto.getRandomValues(new Uint8Array(32));
    const rawId = base64ToUint8Array(credentialIdBase64);
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            id: new Uint8Array(rawId).buffer,
            type: 'public-key',
            transports: ['internal'],
          },
        ],
        userVerification: 'required',
        timeout: 60000,
      },
    });

    if (!assertion) {
      return { ok: false, errorMessage: 'Verifikasi sidik jari dibatalkan.' };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      errorMessage:
        'Verifikasi sidik jari gagal atau dibatasi oleh iframe pratinjau. Silakan masukkan password.',
    };
  }
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
