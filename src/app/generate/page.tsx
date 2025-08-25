
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/app-layout';
import { KavyaSrishtiClient } from '@/components/kavya-srishti-client';

export default function GeneratePage() {
  const router = useRouter();

  useEffect(() => {
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    if (!isAuthenticated) {
      router.replace('/');
    }
  }, [router]);

  return (
    <AppLayout>
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <KavyaSrishtiClient />
      </main>
    </AppLayout>
  );
}
