import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Email Verification',
};

export default function VerifyEmailLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
