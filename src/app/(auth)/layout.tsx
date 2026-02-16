import React from 'react';
import { Metadata } from 'next';
import { loginMetadata } from '@/lib/constant';

export const metadata: Metadata = {
  title: loginMetadata.title,
  description: loginMetadata.description
};

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return <div className="relative inset-0 min-h-dvh">{children}</div>;
};

export default AuthLayout;
