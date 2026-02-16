import NextAuth, { DefaultSession } from 'next-auth';
import { JWT as DefaultJWT } from 'next-auth/jwt';

type AccessControlMap = Record<
  string, // DepartmentCode
  Record<
    string, // PageCode
    string[] // Actions: READ, CREATE, UPDATE, etc.
  >
>;

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name: string;
      role: string;
      isAdmin: boolean;
      departments: string[];
      accessControlMap: AccessControlMap;
      email: string;
    } & DefaultSession['user'];

    accessToken: string;
    error?: string;
  }

  interface User {
    access_token: string;
    refresh_token: string;
    is_admin: boolean;
    role: string;
    departments: string[];
    access_control_map: AccessControlMap;
    user_id: string;
    user: string;
    expires_in: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    role: string;
    isAdmin: boolean;
    departments: string[];
    accessControlMap: AccessControlMap;
    userId: string;
    userName: string;
    email: string;
    error?: string;
  }
}
