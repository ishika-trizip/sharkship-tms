declare namespace NodeJS {
  interface ProcessEnv {
    API_URI: string;
    AUTH_SECRET: string;
    NEXT_PUBLIC_OTP_API_KEY: string;
    NEXT_PUBLIC_OTP_CLIENT: string;
  }
}
