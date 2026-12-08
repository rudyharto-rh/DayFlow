import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { APP_NAME, APP_SLUG } from '../config/brand';
import {
  BACKUP_FILE_NAME,
  parseRangkaiBackupJson,
  RangkaiBackupPayload,
} from './backup';

export const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}
provider.setCustomParameters({
  prompt: 'select_account',
});

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export interface DriveBackupFileMeta {
  id: string;
  name: string;
  modifiedTime: string;
  size?: string;
}

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: (user: User | null) => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.(user);
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.(null);
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string }> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const logoutGoogle = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
};

function handleUnauthorizedIfNeeded(res: Response): void {
  if (res.status === 401) {
    cachedAccessToken = null;
    throw new Error('TOKEN_EXPIRED');
  }
}

export async function findDriveBackupFile(
  accessToken: string
): Promise<DriveBackupFileMeta | null> {
  const q = encodeURIComponent(`name = '${BACKUP_FILE_NAME}' and trashed = false`);
  const fields = encodeURIComponent('files(id,name,modifiedTime,size)');
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&spaces=drive&orderBy=modifiedTime desc&fields=${fields}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  handleUnauthorizedIfNeeded(res);
  if (!res.ok) {
    throw new Error(`Drive search failed (${res.status})`);
  }
  const data = (await res.json()) as { files?: DriveBackupFileMeta[] };
  return data.files && data.files.length > 0 ? data.files[0] : null;
}

export async function downloadDriveBackup(
  accessToken: string,
  fileId: string
): Promise<RangkaiBackupPayload> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  handleUnauthorizedIfNeeded(res);
  if (!res.ok) {
    throw new Error(`Drive download failed (${res.status})`);
  }
  const text = await res.text();
  return parseRangkaiBackupJson(text);
}

export async function uploadDriveBackup(
  accessToken: string,
  payload: RangkaiBackupPayload,
  existingFileId?: string
): Promise<DriveBackupFileMeta> {
  const boundary = `${APP_SLUG}_boundary_${Date.now()}`;
  const metadata = existingFileId
    ? { name: BACKUP_FILE_NAME, mimeType: 'application/json' }
    : {
        name: BACKUP_FILE_NAME,
        mimeType: 'application/json',
        description: `${APP_NAME} modular productivity & finance workspace backup`,
      };

  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(payload, null, 2)}\r\n` +
    `--${boundary}--`;

  const url = existingFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existingFileId)}?uploadType=multipart&fields=id,name,modifiedTime,size`
    : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime,size`;

  const res = await fetch(url, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
  });
  handleUnauthorizedIfNeeded(res);
  if (!res.ok) {
    throw new Error(`Drive upload failed (${res.status})`);
  }
  return (await res.json()) as DriveBackupFileMeta;
}
