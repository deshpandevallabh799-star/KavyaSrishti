
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { KavyaSrishtiClient } from '@/components/kavya-srishti-client';

export default function GeneratePage() {
  const router = useRouter();

  useEffect(() => {
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [router]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background p-4 transition-colors">
      <KavyaSrishtiClient />
    </main>
  );
}
