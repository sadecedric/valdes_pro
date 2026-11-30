'use client';

import { useState } from 'react';

const multipliers = ['×349.68', '×69.93', '×27.97', '×11.18', '×6.71', '×4.02', '×2.41', '×1.93', '×1.54', '×1.23'];

export default function AppleFortunePage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [id, setId] = useState('');
  const [promo, setPromo] = useState('');
  const [error, setError] = useState('');
  const [predictions, setPredictions] = useState([]);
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
    setPredictions((current) => {
      const next = [...current];
      const nextRow = multipliers.length - 1 - next.length;
      if (nextRow >= 0) next.push({ row: nextRow, col: Math.floor(Math.random() * 5) });
      return next;
    });
  }

  return (
    <main className="fortune-page">
      <header className="fortune-header">
        <a className="fortune-title" href="/">HACK APPLE OF FORTUNE <span>🍎</span></a>
        {loggedIn && <a href="/" className="fortune-exit" aria-label="Quitter">⇥</a>}
      </header>

      {!loggedIn ? (
        <>
          <section className="fortune-intro">
            <button className="fortune-primary" onClick={() => document.getElementById('fortune-id')?.focus()}>ACCÉDER AU BOT</button>
            <div className="fortune-promo-card">
              <h2>INSCRIPTION AVEC LE CODE PROMO ZEL55</h2>
              <button className="fortune-primary">S&apos;INSCRIRE SUR PARIPESSA</button>
            </div>
          </section>
          <div className="fortune-backdrop" />
          <section className="fortune-dialog" aria-labelledby="login-heading">
            <button className="fortune-close" onClick={() => window.location.assign('/')} aria-label="Fermer">×</button>
            <h1 id="login-heading">ACCÈS AU BOT</h1>
            <p>Saisissez votre ID et votre code promo autorisés.</p>
            <form onSubmit={login}>
              <label htmlFor="fortune-id">ID</label>
              <input id="fortune-id" inputMode="numeric" autoComplete="username" value={id} onChange={(e) => setId(e.target.value)} required />
              <label htmlFor="fortune-promo">Code promo</label>
              <input id="fortune-promo" autoComplete="off" value={promo} onChange={(e) => setPromo(e.target.value)} required />
              {error && <p className="fortune-error" role="alert">{error}</p>}
              <button className="fortune-submit" type="submit" disabled={loading}>{loading ? 'VÉRIFICATION…' : 'VALIDER'}</button>
            </form>
          </section>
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
          <p className="fortune-note">Grille de démonstration : les cases affichées ne prédisent pas les résultats réels du jeu.</p>
        </>
      )}
    </main>
  );
}
