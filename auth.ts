import NextAuth from 'next-auth';

import authConfig from './auth.config';

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut
} = NextAuth({
  session: {
    strategy: 'jwt',
    /* The session will be valid for 1 hour (1 hour * 60 minutes * 60 seconds) 
    after the session is initiated (or the session is re-initiated) 
    and the user is logged in.
    The session will be invalidated after this period.
    The user will have to log in again. */
    maxAge: 3600
  },
  ...authConfig
});
