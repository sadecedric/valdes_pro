'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import VerificationGate from '@/components/VerificationGate';

function VerificationPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const game = searchParams.get('game') === 'crash' ? 'crash' : 'apple-fortune';
  const accountId = searchParams.get('id') || '';
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const key = `preverified_${game}_id`;
    if (!accountId || sessionStorage.getItem(key) !== accountId) {
      router.replace(game === 'crash' ? '/crash' : '/apple-fortune');
      return;
    }
    setAuthorized(true);
  }, [accountId, game, router]);

  async function complete(accountId) {
    const response = await fetch('/api/apple-fortune/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: accountId, promo: 'ZEL55' }),
    });
    if (!response.ok) throw new Error('La vérification du compte a échoué.');
    sessionStorage.removeItem(`preverified_${game}_id`);
    if (game === 'crash') window.location.assign('https://crash-kohl.vercel.app/predictor');
    else router.push(`/apple-fortune?verified=1&id=${encodeURIComponent(accountId)}`);
  }

  if (!authorized) return <main className="verification-page"><p>Chargement de la vérification…</p></main>;

  return <VerificationGate initialAccountId={accountId} onClose={() => router.back()} onVerified={complete} />;
}

export default function VerificationPage() {
  return <Suspense fallback={<main className="verification-page"><p>Chargement de la vérification…</p></main>}><VerificationPageContent /></Suspense>;
}
