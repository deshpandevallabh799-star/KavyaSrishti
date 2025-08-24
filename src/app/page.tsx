import { KavyaSrishtiClient } from '@/components/kavya-srishti-client';

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background p-4 transition-colors">
      <KavyaSrishtiClient />
    </main>
  );
}
