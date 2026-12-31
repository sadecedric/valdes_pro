'use client';

import { useEffect, useState } from 'react';
import { PLATFORMS } from '@/lib/config';

const CRASH_PREDICTOR_URL = 'https://crash-kohl.vercel.app/predictor';

export default function CrashPage() {
  const [id, setId] = useState('');
  const [promo, setPromo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [choice, setChoice] = useState('');
  const [showFirstTimeWarning, setShowFirstTimeWarning] = useState(false);

  useEffect(() => {
    sessionStorage.removeItem('crash_bot_access');
  }, []);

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
      window.location.assign(CRASH_PREDICTOR_URL);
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
          {!choice ? <>
            <p>Choisissez la situation qui vous correspond.</p>
            <div className="crash-choice-list">
              <button type="button" onClick={() => window.location.assign('/verification?game=crash')}>Je viens de m’inscrire et je veux accéder au bot</button>
              <button type="button" onClick={() => setShowFirstTimeWarning(true)}>Je me suis déjà connecté au bot</button>
            </div>
          </> : <>
            <button className="crash-change-choice" type="button" onClick={() => { setChoice(''); setError(''); }}>← Retour aux choix</button>
            <p>Saisissez l’ID reçu sur la plateforme et le code promo utilisé.</p>
            <form onSubmit={login} className="crash-form">
              <label htmlFor="crash-id">ID</label>
              <input id="crash-id" type="text" inputMode="numeric" pattern="[0-9]{1,10}" maxLength={10} autoComplete="username" value={id} onChange={(event) => setId(event.target.value.replace(/\D/g, '').slice(0, 10))} required />
              <label htmlFor="crash-promo">Code promo</label>
              <input id="crash-promo" type="text" autoComplete="off" value={promo} onChange={(event) => setPromo(event.target.value)} required />
              {error && <p className="crash-error" role="alert">{error}</p>}
              <button className="crash-submit" type="submit" disabled={loading}>{loading ? 'Validation…' : 'Valider'}</button>
            </form>
          </>}
        </section>
      </div>
      {showFirstTimeWarning && <div className="crash-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowFirstTimeWarning(false); }}><section className="crash-warning-modal" role="dialog" aria-modal="true" aria-labelledby="crash-warning-title"><button type="button" className="crash-warning-close" aria-label="Fermer" onClick={() => setShowFirstTimeWarning(false)}>×</button><span className="crash-warning-icon">ℹ</span><h2 id="crash-warning-title">Déjà connecté au bot ?</h2><p>Cette option fonctionne seulement si vous vous êtes déjà connecté au bot au moins une fois. Si c’est votre première fois, choisissez « Je viens de m’inscrire et je veux accéder au bot » pour envoyer vos captures.</p><div className="crash-warning-actions"><button type="button" className="crash-warning-secondary" onClick={() => setShowFirstTimeWarning(false)}>Retour</button><button type="button" className="crash-warning-primary" onClick={() => { setShowFirstTimeWarning(false); setChoice('returning'); }}>Continuer</button></div></section></div>}
    </main>
  );
}
