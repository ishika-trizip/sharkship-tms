'use client';

import { useSession } from 'next-auth/react';
import posthog from 'posthog-js';
import { PostHogProvider } from 'posthog-js/react';
import { useEffect } from 'react';

if (typeof window !== 'undefined') {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    ui_host: 'https://us.posthog.com',
    capture_pageleave: true,
    capture_pageview: false, // Disable automatic pageview capture, as we capture manually
    disable_session_recording: true,
    session_recording: {
      maskAllInputs: false
    },
    loaded: posthog => {
      if (process.env.NODE_ENV === 'development') posthog.debug();
    }
  });
}

export function PHProvider({ children }: { children: React.ReactNode }) {
  return (
    <PostHogProvider client={posthog}>
      <PostHogAuthProvider>{children}</PostHogAuthProvider>
    </PostHogProvider>
  );
}

function PostHogAuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useSession();

  useEffect(() => {
    if (auth.status === 'authenticated') {
      posthog.identify(auth.data?.user?.user_id, {
        name: auth.data?.user?.user
      });
    } else if (auth.status === 'unauthenticated') {
      posthog.reset(true);
    }
  }, [auth]);

  return children;
}
