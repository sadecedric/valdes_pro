'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { PLATFORMS } from '@/lib/config';

const multipliers = ['×349.68', '×69.93', '×27.97', '×11.18', '×6.71', '×4.02', '×2.41', '×1.93', '×1.54', '×1.23'];

function AppleFortuneContent() {
  const searchParams = useSearchParams();
  const [loggedIn, setLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [id, setId] = useState('');
  const [promo, setPromo] = useState('');
  const [error, setError] = useState('');
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [choice, setChoice] = useState('');
  const [showFirstTimeWarning, setShowFirstTimeWarning] = useState(false);

  useEffect(() => {
    if (searchParams.get('verified') !== '1') return;
    setId(searchParams.get('id') || '');
    setLoggedIn(true);
  }, [searchParams]);

  async function login(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/apple-fortune/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: id.trim(), promo: promo.trim() }),
      });
      if (!response.ok) {
        setError('Identifiants incorrects. Vérifiez votre ID et votre code promo.');
        return;
      }
      setLoggedIn(true);
    } catch {
      setError('Connexion impossible. Réessayez.');
    } finally {
      setLoading(false);
    }
  }

  function makePredictions() {
    setPredictions((current) => {
      const nextRow = multipliers.length - 1 - current.length;
      if (nextRow < 0) return current;
      return [...current, { row: nextRow, col: Math.floor(Math.random() * 5) }];
    });
  }

  return (
    <main className={`fortune-page${loggedIn ? ' fortune-game' : ''}`}>
      <header className="fortune-header">
        <a className="fortune-title" href="/">HACK APPLE OF FORTUNE <span>🍎</span></a>
        {loggedIn && <a href="/" className="fortune-exit" aria-label="Quitter">⇥</a>}
      </header>

      {!loggedIn ? (
        <>
          <section className="fortune-intro">
            <button className="fortune-primary" onClick={() => setShowLogin(true)}>ACCÉDER AU BOT</button>
            <div className="fortune-promo-card">
              <h2>INSCRIPTION AVEC LE CODE PROMO ZEL55</h2>
              <div className="fortune-bookmaker-links">
                {PLATFORMS.map((platform) => (
                  <a className="fortune-primary fortune-link-button" key={platform.name} href={platform.url} target="_blank" rel="noopener noreferrer">
                    S&apos;INSCRIRE SUR {platform.name}
                  </a>
                ))}
              </div>
            </div>
            <section className="fortune-assistant-card">
              <h2>ASSISTANT IA</h2>
              <p>Posez votre question sur le bot HACK APPLE OF FORTUNE 🍎</p>
              <a className="fortune-ask-button" href="/">POSER UNE QUESTION</a>
            </section>
          </section>
          {showLogin && <>
            <div className="fortune-backdrop" onClick={() => setShowLogin(false)} />
            <section className="fortune-dialog" aria-labelledby="login-heading">
              <button className="fortune-close" onClick={() => setShowLogin(false)} aria-label="Fermer">×</button>
              <h1 id="login-heading">ACCÈS AU BOT</h1>
              {!choice ? <>
                <p>Choisissez la situation qui vous correspond.</p>
                <div className="crash-choice-list">
                  <button type="button" onClick={() => window.location.assign('/verification?game=apple-fortune')}>Je viens de m’inscrire et je veux accéder au bot</button>
                  <button type="button" onClick={() => setShowFirstTimeWarning(true)}>Je me suis déjà connecté au bot</button>
                </div>
              </> : <>
                <button className="crash-change-choice" type="button" onClick={() => { setChoice(''); setError(''); }}>← Retour aux choix</button>
                <p>Saisissez l’ID reçu sur la plateforme et le code promo utilisé.</p>
                <form onSubmit={login}>
                  <label htmlFor="fortune-id">ID</label>
                  <input id="fortune-id" type="text" inputMode="numeric" pattern="[0-9]{1,10}" maxLength={10} autoComplete="username" aria-describedby="fortune-id-help" value={id} onChange={(e) => setId(e.target.value.replace(/\D/g, '').slice(0, 10))} required />
                  <p id="fortune-id-help" className="text-sm leading-relaxed text-white/80">Saisissez l’ID reçu sur 1XBET ou MELBET après votre inscription.</p>
                  <label htmlFor="fortune-promo">Code promo</label>
                  <input id="fortune-promo" autoComplete="off" value={promo} onChange={(e) => setPromo(e.target.value)} required />
                  {error && <p className="fortune-error" role="alert">{error}</p>}
                  <button className="fortune-submit" type="submit" disabled={loading}>{loading ? 'Validation…' : 'Valider'}</button>
                </form>
              </>}
            </section>
          </>}
        </>
      ) : (
        <>
          <section className="fortune-board" aria-label="Grille de prédictions">
            {multipliers.map((multiplier, row) => (
              <div className="fortune-row" key={multiplier}>
                <span className="fortune-multiplier">{multiplier}</span>
                {Array.from({ length: 5 }, (_, col) => {
                  const selected = predictions.some((prediction) => prediction.row === row && prediction.col === col);
                  return (
                    <div className={`fortune-cell${selected ? ' is-predicted' : ''}`} key={col} aria-label={selected ? 'Case sélectionnée' : 'Case'}>
                      <img src={selected ? '/apple-token.svg' : '/mushroom-token.svg'} alt="" />
                    </div>
                  );
                })}
              </div>
            ))}
          </section>
          <footer className="fortune-actions">
            <button className="fortune-clear" onClick={() => setPredictions([])}>EFFACER LES<br />PRÉDICTIONS</button>
            <button className="fortune-predict" onClick={makePredictions} disabled={predictions.length >= multipliers.length}>
              {predictions.length >= multipliers.length ? 'GRILLE COMPLÈTE' : 'PRÉDICTIONS'}
            </button>
          </footer>
        </>
      )}
      {showFirstTimeWarning && <div className="crash-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowFirstTimeWarning(false); }}><section className="crash-warning-modal crash-warning-danger" role="dialog" aria-modal="true" aria-labelledby="fortune-warning-title"><button type="button" className="crash-warning-close" aria-label="Fermer" onClick={() => setShowFirstTimeWarning(false)}>×</button><span className="crash-warning-icon">!</span><h2 id="fortune-warning-title">Attention : déjà connecté au bot ?</h2><p>Cette option fonctionne uniquement si vous vous êtes déjà connecté au bot au moins une fois. Si c’est votre première fois, revenez en arrière et choisissez « Je viens de m’inscrire et je veux accéder au bot » pour envoyer vos captures.</p><div className="crash-warning-actions"><button type="button" className="crash-warning-secondary" onClick={() => setShowFirstTimeWarning(false)}>Retour</button><button type="button" className="crash-warning-primary" onClick={() => { setShowFirstTimeWarning(false); setChoice('returning'); }}>Continuer</button></div></section></div>}
    </main>
  );
}

export default function AppleFortunePage() {
  return <Suspense fallback={<main className="fortune-page" />}><AppleFortuneContent /></Suspense>;
}
