import { BASE_URL } from '@/lib/constant';
import { createSignUpPayload } from '@/util/sign-up';
import type { NextAuthConfig } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { cookies } from 'next/headers';

const refreshTokenApiCall = async (token: any) => {
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh_token_login`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-refresh-token': token.refreshToken
      }
    });

    if (!res.ok) throw new Error("Refresh failed");

    const user = await res.json();
    return {
      ...token,
      refreshToken: user.refresh_token,
      accessToken: user.access_token,
      expiresIn: Date.now() + 3600 * 1000 - 2000,
      username: user.user,
      role: user.role,
      email: user.email,
      sub_user_id: user.sub_user_id
    };
  } catch (error) {
    console.error('Refresh token failed', error);
    return {
      ...token,
      error: 'RefreshAccessTokenError',
    };
  }
};

const credentialsPasswordConfig = Credentials({
  id: 'password-login',
  name: 'Password Login',
  credentials: {
    phone_no: { label: 'PhoneNumber', type: 'text' },
    password: { label: 'Password', type: 'password' }
  },
  async authorize(credentials, req) {
    if (!credentials?.phone_no || !credentials?.password) return null;
    const { phone_no, password } = credentials;

    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ phone_no, password }),
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const cookie = await cookies();

    if (!res.ok) {
      // const header = res.headers.get('server');
      // if (header) {
      //   cookie.delete('user_id');
      //   cookie.delete('message');
      //   throw Error('Internal server error, please try again later', {
      //     cause: {
      //       message: res.statusText
      //     }
      //   });
      // }
      const error = await res.json();
      if (res.status === 403) {
        cookie.set('user_id', error.user_id);
        cookie.set('message', error.message);
        throw Error(error.message);
      }
      cookie.delete('user_id');
      cookie.delete('message');
      throw Error(error.message);
    }
    if (res.ok) {
      const user = await res.json();
      return user;
    }
    return null;
  }
});

const credentialsOtpConfig = Credentials({
  id: 'otp-login',
  name: 'OTP Login',
  credentials: {
    phone_no: { label: 'PhoneNumber', type: 'text' },
    verify_id: { label: 'VerifyId', type: 'text' },
    otp: { label: 'OTP', type: 'text' }
  },
  async authorize(credentials, req) {
    if (!credentials?.phone_no || !credentials?.otp || !credentials?.verify_id)
      return null;
    const { phone_no, otp, verify_id } = credentials;
    const res = await fetch(`${BASE_URL}/auth/otp-login`, {
      method: 'POST',
      body: JSON.stringify({ phone_no, verify_id, otp }),
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const cookie = await cookies();
    if (!res.ok) {
      // const header = res.headers.get('server');
      // if (header) {
      //   cookie.delete('user_id');
      //   cookie.delete('message');
      //   throw Error('Internal server error, please try again later', {
      //     cause: {
      //       message: res.statusText
      //     }
      //   });
      // }
      const error = await res.json();
      if (res.status === 403) {
        cookie.set('user_id', error.user_id);
        cookie.set('message', error.message);
        throw Error(error.message);
      }
      cookie.delete('user_id');
      cookie.delete('message');
      throw Error(error.message);
    }
    if (res.ok) {
      const user = await res.json();
      return user;
    }

    return null;
  }
});

const credentialsWixConfig = Credentials({
  id: 'wix-login',
  name: 'Wix Login',
  credentials: {
    token: { label: 'token', type: 'text' }
  },
  async authorize(credentials) {
    if (!credentials?.token) return null;
    const { token } = credentials;
    const res = await fetch(`${BASE_URL}/auth/wix/login?token=${token}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const cookie = await cookies();

    if (!res.ok) {
      // const header = res.headers.get('server');
      // if (header) {
      //   cookie.delete('user_id');
      //   cookie.delete('message');
      //   throw Error('Internal server error, please try again later', {
      //     cause: {
      //       message: res.statusText
      //     }
      //   });
      // }
      const error = await res.json();
      if (res.status === 403) {
        cookie.set('user_id', error.user_id);
        cookie.set('message', error.message);
        throw Error(error.message);
      }
      cookie.delete('user_id');
      cookie.delete('message');
      throw Error(error.message);
    }
    if (res.ok) {
      const user = await res.json();
      return user;
    }
    return null;
  }
});

const credentialsSignUpConfig = Credentials({
  id: 'sign-up',
  name: 'Sign Up',
  credentials: {
    otp: { label: 'OTP', type: 'number' },
    verifyId: { label: 'VerifyId', type: 'text' },
    firstName: { label: 'First Name', type: 'text' },
    middleName: { label: 'Middle Name', type: 'text' },
    lastName: { label: 'Last Name', type: 'text' },
    password: { label: 'Password', type: 'password' },
    email: { label: 'Email', type: 'email' },
    businessName: { label: 'Business Name', type: 'text' },
    typeOfBusiness: { label: 'Type of Business', type: 'text' },
    entityType: { label: 'Entity Type', type: 'text' },
    source: { label: 'Source', type: 'text' },
    phone_no: { label: 'Phone Number', type: 'number' },
    address_lane1: { label: 'Address Lane 1', type: 'text' },
    address_lane2: { label: 'Address Lane 2', type: 'text' },
    landmark: { label: 'Landmark', type: 'text' },
    city: { label: 'City', type: 'text' },
    state: { label: 'State', type: 'text' },
    Pin: { label: 'Pin', type: 'text' }
  },

  async authorize(credentials) {
    if (!credentials?.otp || !credentials?.verifyId)
      throw Error('Something went wrong, please try again later');
    const payload = createSignUpPayload(credentials);
    const res = await fetch(`${BASE_URL}/user/register`, {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!res.ok) {
      // const header = res.headers.get('server');
      // if (header) {
      //   throw Error('Internal server error, please try again later', {
      //     cause: {
      //       message: res.statusText
      //     }
      //   });
      // }
      const error = await res.json();
      throw Error(error.message, {
        cause: {
          message: res.statusText
        }
      });
    }
    if (res.ok) {
      const user = await res.json();
      return user;
    }
    return null;
  }
});

const credentialsSignUpVerifyConfig = Credentials({
  id: 'sign-up-verify',
  name: 'Sign Up Verify',
  credentials: {
    user_id: { label: 'UserId', type: 'text' },
    phone_no: { label: 'PhoneNumber', type: 'text' },
    verify_id: { label: 'VerifyId', type: 'text' },
    otp: { label: 'OTP', type: 'number' }
  },
  async authorize(credentials) {
    if (
      !credentials?.phone_no ||
      !credentials?.otp ||
      !credentials?.verify_id ||
      !credentials?.user_id
    )
      throw Error('Invalid credentials');
    const { phone_no, otp, verify_id, user_id } = credentials;
    const res = await fetch(`${BASE_URL}/user/verifyMobileOtp`, {
      method: 'POST',
      body: JSON.stringify({ phone_no, verify_id, otp, user_id }),
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!res.ok) {
      // const header = res.headers.get('server');
      // if (header) {
      //   throw Error('Internal server error, please try again later', {
      //     cause: {
      //       message: res.statusText
      //     }
      //   });
      // }
      const error = await res.json();
      throw Error(error.message);
    }
    if (res.ok) {
      const user = await res.json();
      return user;
    }
    return null;
  }
});

export default {
  providers: [
    credentialsPasswordConfig,
    credentialsOtpConfig,
    credentialsSignUpConfig,
    credentialsSignUpVerifyConfig,
    credentialsWixConfig
  ],
  callbacks: {
    async jwt({ token, user }) {
      // 🔐 FIRST LOGIN
      if (user) {
        token.accessToken = user.access_token;
        token.refreshToken = user.refresh_token;
        token.accessTokenExpires = Date.now() + 60 * 60 * 1000; // 1h
        token.isAdmin = user.is_admin;
        token.role = user.role;
        token.departments = user.departments ?? [];
        token.accessControlMap = user.access_control_map ?? {};
        token.userId = user.user_id;
        token.userName = user.user;
        token.email = user.email ?? "";
        return token;
      }

      // ⏳ ACCESS TOKEN STILL VALID
      if (Date.now() < token.accessTokenExpires) {
        return token;
      }

      // 🔁 ACCESS TOKEN EXPIRED → REFRESH
      return await refreshTokenApiCall(token);
    },

    async session({ session, token }) {
      // ✅ EXTEND, don't replace
      session.user = {
        ...session.user, // <-- IMPORTANT
        id: token.userId,
        name: token.userName,
        role: token.role,
        isAdmin: token.isAdmin,
        departments: token.departments,
        accessControlMap: token.accessControlMap, // ✅ UI gets it
        email: token.email,
      };

      session.accessToken = token.accessToken;
      session.error = token.error;

      return session;
    }
  },
  pages: {
    signIn: '/sign-in'
  },
  trustHost: true,
  secret: process.env.AUTH_SECRET
} satisfies NextAuthConfig;
