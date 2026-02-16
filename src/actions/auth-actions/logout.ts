'use server';

import { BASE_URL } from '@/lib/constant';
import { auth } from 'auth';


export const Logout = async (allSession: boolean) => {
  console.log('allSession',allSession)
  const session = await auth()
  if (!session) return

  if (session.error === "RefreshAccessTokenError") {
    return
  }

  const res = await fetch(`${BASE_URL}/auth/logout?allSession=${allSession}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.accessToken}`
    }
  });

  // 401 = token/session already invalid (e.g. session deleted in DB). Still clear frontend session.
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    if (res.status === 401) {
      return true; // Let caller signOut() so cookie is cleared
    }
    throw new Error(error?.message ?? 'Logout failed');
  }
  return true;
};
