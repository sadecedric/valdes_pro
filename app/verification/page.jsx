'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import VerificationGate from '@/components/VerificationGate';

function VerificationPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const game = searchParams.get('game') === 'crash' ? 'crash' : 'apple-fortune';

  async function complete(accountId) {
    const response = await fetch('/api/apple-fortune/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: accountId, promo: 'ZEL55' }),
    });
    if (!response.ok) throw new Error('La vérification du compte a échoué.');
    if (game === 'crash') window.location.assign('https://crash-kohl.vercel.app/predictor');
    else router.push(`/apple-fortune?verified=1&id=${encodeURIComponent(accountId)}`);
  }

  return <VerificationGate initialAccountId={searchParams.get('id') || ''} onClose={() => router.back()} onVerified={complete} />;
}

export default function VerificationPage() {
  return <Suspense fallback={<main className="verification-page"><p>Chargement de la vérification…</p></main>}><VerificationPageContent /></Suspense>;
}
