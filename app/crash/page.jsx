'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PLATFORMS } from '@/lib/config';

export default function CrashPage() {
  const router = useRouter();
  const [id, setId] = useState('');
  const [promo, setPromo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);


  async function login(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/apple-fortune/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: id.trim(), promo: promo.trim() }),
      });
      if (!response.ok) {
        setError('Identifiants incorrects. Vérifiez votre ID et votre code promo.');
        return;
      }
      sessionStorage.setItem('preverified_crash_id', id.trim());
      router.push(`/verification?game=crash&id=${encodeURIComponent(id.trim())}`);
    } catch {
      setError('Connexion impossible. Réessayez.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="crash-entry">
      <header className="crash-entry-header">
        <a href="/" className="crash-back" aria-label="Retour à l’accueil">←</a>
        <strong>CRASH BOT</strong>
      </header>

      <div className="crash-entry-content">
        <section className="crash-hero">
          <span className="crash-hero-icon" aria-hidden="true">✈</span>
          <p className="crash-eyebrow">ACCÈS AU BOT</p>
          <h1>Jeu Crash</h1>
          <p>Inscrivez-vous sur une plateforme partenaire, puis connectez-vous avec votre ID et le code promo.</p>
        </section>

        <section className="crash-card" aria-labelledby="crash-platforms-heading">
          <h2 id="crash-platforms-heading">1. Inscription sur une plateforme</h2>
          <p>Utilisez le code promo <strong>ZEL55</strong> lors de votre inscription.</p>
          <div className="crash-platform-links">
            {PLATFORMS.map((platform) => (
              <a key={platform.name} href={platform.url} target="_blank" rel="noopener noreferrer">
                S’inscrire sur {platform.name} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </section>

        <section className="crash-card crash-access-card" aria-labelledby="crash-form-heading">
          <h2 id="crash-form-heading">2. Accéder au bot</h2>
          <p>Saisissez l’ID reçu sur la plateforme et le code promo utilisé. La capture d’écran sera demandée après cette étape.</p>
          <form onSubmit={login} className="crash-form">
            <label htmlFor="crash-id">ID</label>
            <input id="crash-id" type="text" inputMode="numeric" pattern="[0-9]{1,10}" maxLength={10} autoComplete="username" value={id} onChange={(event) => setId(event.target.value.replace(/\D/g, '').slice(0, 10))} required />
            <label htmlFor="crash-promo">Code promo</label>
            <input id="crash-promo" type="text" autoComplete="off" value={promo} onChange={(event) => setPromo(event.target.value)} required />
            {error && <p className="crash-error" role="alert">{error}</p>}
            <button className="crash-submit" type="submit" disabled={loading}>{loading ? 'Validation…' : 'Lancer la vérification'}</button>
          </form>
        </section>
      </div>
    </main>
  );
}
