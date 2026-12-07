'use client';

import { useState } from 'react';
import { PLATFORMS } from '@/lib/config';

const multipliers = ['×349.68', '×69.93', '×27.97', '×11.18', '×6.71', '×4.02', '×2.41', '×1.93', '×1.54', '×1.23'];

export default function AppleFortunePage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [id, setId] = useState('');
  const [promo, setPromo] = useState('');
  const [error, setError] = useState('');
  const [predictions, setPredictions] = useState([]);
  const [predictedOdds, setPredictedOdds] = useState(null);
  const [loading, setLoading] = useState(false);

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
    const nextRow = multipliers.length - 1 - predictions.length;
    if (nextRow < 0) return;

    setPredictions((current) => [...current, { row: nextRow, col: Math.floor(Math.random() * 5) }]);
    setPredictedOdds(multipliers[nextRow]);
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
              <p>Saisissez votre ID et votre code promo autorisés.</p>
              <form onSubmit={login}>
                <label htmlFor="fortune-id">ID</label>
                <input id="fortune-id" type="text" inputMode="numeric" pattern="[0-9]{9}" maxLength={9} autoComplete="username" aria-describedby="fortune-id-help" value={id} onChange={(e) => setId(e.target.value.replace(/\D/g, '').slice(0, 9))} required />
                <p id="fortune-id-help" className="text-sm leading-relaxed text-white/80">Saisissez l’ID reçu sur le bookmaker (1XBET ou PARIPESA) après votre inscription.</p>
                <label htmlFor="fortune-promo">Code promo</label>
                <input id="fortune-promo" autoComplete="off" value={promo} onChange={(e) => setPromo(e.target.value)} required />
                {error && <p className="fortune-error" role="alert">{error}</p>}
                <button className="fortune-submit" type="submit" disabled={loading}>{loading ? 'VÉRIFICATION…' : 'VALIDER'}</button>
              </form>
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
            <button className="fortune-clear" onClick={() => { setPredictions([]); setPredictedOdds(null); }}>EFFACER LES<br />PRÉDICTIONS</button>
            <button className="fortune-predict" onClick={makePredictions} disabled={predictions.length >= multipliers.length}>
              {predictions.length >= multipliers.length ? 'GRILLE COMPLÈTE' : 'PRÉDICTIONS'}
            </button>
          </footer>
          {predictedOdds && (
            <div className="fortune-odds-backdrop" onClick={() => setPredictedOdds(null)}>
              <section className="fortune-odds-modal" role="dialog" aria-modal="true" aria-labelledby="fortune-odds-title" onClick={(event) => event.stopPropagation()}>
                <button className="fortune-close" onClick={() => setPredictedOdds(null)} aria-label="Fermer">×</button>
                <h2 id="fortune-odds-title">COTE PRÉDITE</h2>
                <strong>{predictedOdds}</strong>
                <button className="fortune-submit" onClick={() => setPredictedOdds(null)}>CONTINUER</button>
              </section>
            </div>
          )}
        </>
      )}
    </main>
  );
}
