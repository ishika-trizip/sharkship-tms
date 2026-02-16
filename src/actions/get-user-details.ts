import { BASE_URL } from '@/lib/constant';
import { UserDetailsType } from 'types';

export const getUserDetails = async (user?: string) => {
  const res = await fetch(`${BASE_URL}/user/details`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${user}`
    }
  });
  const data = await res.json();
  return data as UserDetailsType;
};

// export const getSubUserDetailsById = async (user?: string, id?: string) => {
//   const res = await fetch(`${BASE_URL}/user/sub-user/${id}`, {
//     method: 'GET',
//     headers: {
//       'Content-Type': 'application/json',
//       Authorization: `Bearer ${user}`
//     }
//   });

//   const data = await res.json();
//   return data as SubUserType;
// };
