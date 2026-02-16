// 'use server';

import { BASE_URL } from '@/lib/constant';
import { OtpVerifyFormSchema } from 'types';
import { z } from 'zod';

export const verifyOtp = async (
  values: z.infer<typeof OtpVerifyFormSchema>
) => {
  const res = await fetch(`${BASE_URL}/user/verifyMobileOtp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      user_id: values.user_id,
      phone_no: `${values.phone_no}`,
      verify_id: values.verify_id,
      otp: values.otp
    })
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }
  const data = await res.json();
  return data;
};

export const verifyMobileOtp = async (
  values: z.infer<typeof OtpVerifyFormSchema>,
  user?: string
) => {
  const res = await fetch(`${BASE_URL}/user/verify-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${user}`
    },
    body: JSON.stringify({
      phone_number: `${values.phone_no}`,
      verify_id: values.verify_id,
      otp: values.otp
    })
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }
  const data = await res.json();
  return data;
};

export const generateOtp = async (
  phoneNumber: string,
  otp_type: 'LOGIN' | 'VERIFY'
) => {
  const res = await fetch(`${BASE_URL}/auth/generate-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      client: process.env.NEXT_PUBLIC_OTP_CLIENT!,
      api_key: process.env.NEXT_PUBLIC_OTP_API_KEY!
    },
    body: JSON.stringify({ phone_no: phoneNumber, otp_type: otp_type })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }
  const data = await res.json();
  return data;
};

export const retryOtp = async ({
  userId,
  phone_no
}: {
  userId: string;
  phone_no: number;
}) => {
  const res = await fetch(`${BASE_URL}/user/retryOtp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ user_id: userId, phone_no })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }
  const data = await res.json();
  return data;
};
