'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

function nextCote() {
  return Number((1.1 + Math.random() * 4.9).toFixed(2));
}

export default function CrashPredictionPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [cote, setCote] = useState('—');
  const [sequence, setSequence] = useState(0);

  useEffect(() => {
    if (sessionStorage.getItem('crash_bot_access') === 'true') setAuthorized(true);
    else router.replace('/crash');
  }, [router]);

  useEffect(() => {
    if (!authorized) return;
    let timeout;
    let cancelled = false;
    const showNextCote = () => {
      if (cancelled) return;
      const value = nextCote();
      setCote(`${value.toFixed(2)}×`);
      setSequence((previous) => previous + 1);
      timeout = window.setTimeout(showNextCote, (value + 6) * 1000);
    };
    showNextCote();
    return () => { cancelled = true; window.clearTimeout(timeout); };
  }, [authorized]);

  function logout() {
    sessionStorage.removeItem('crash_bot_access');
    router.replace('/crash');
  }

  if (!authorized) return <main className="crash-prediction" aria-label="Chargement de la page Crash" />;

  return (
    <main className="crash-prediction">
      <header className="crash-prediction-header">
        <strong>CRASH BOT</strong>
        <button type="button" onClick={logout}>Déconnexion</button>
      </header>
      <section className="crash-prediction-center" aria-label="Cote simulée">
        <p>PROCHAINE COTE</p>
        <output key={sequence} aria-live="polite">{cote}</output>
      </section>
    </main>
  );
}
