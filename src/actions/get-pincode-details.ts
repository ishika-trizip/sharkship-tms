import { BASE_URL } from '@/lib/constant';
import { PincodeDetailsType } from 'types';

export const getPincodeDetails = async (pincode: number) => {
  const res = await fetch(`${BASE_URL}/general/pinDetails?pinCode=${pincode}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  });
  if (!res.ok) {
    const error = await res.json();
    return { error: true, message: error.message };
  }
  const data = await res.json();
  return { error: false, data: data as PincodeDetailsType };
};
