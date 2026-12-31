'use client';

import { useEffect, useRef, useState } from 'react';
import { PLATFORMS } from '@/lib/config';
import { verifyDepositImage, verifyPromoImage } from '@/lib/verifyPromoImage';

const promoCode = PLATFORMS.find((platform) => platform.code)?.code || 'ZEL55';
const showLocalExamples = process.env.NODE_ENV === 'development';

function UploadField({ label, file, onChange }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return <div className="verification-upload-wrap">
    <input ref={inputRef} className="verification-file-input" type="file" accept="image/jpeg,image/png" onChange={(event) => onChange(event.target.files?.[0] || null)} aria-label={label} />
    <button type="button" className="verification-upload" onClick={() => inputRef.current?.click()}>
      {file && preview ? <img src={preview} alt="Aperçu de la capture sélectionnée" className="verification-preview" /> : <span className="verification-camera">📸</span>}
      <strong>{file ? 'Changer ma capture' : label}</strong><span>{file ? file.name : 'JPG ou PNG'}</span>
    </button>
  </div>;
}

export default function VerificationGate({ onVerified, onClose, initialAccountId = '' }) {
  const [step, setStep] = useState(1);
  const [accountId, setAccountId] = useState(initialAccountId);
  const [signupImage, setSignupImage] = useState(null);
  const [depositImage, setDepositImage] = useState(null);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [depositChecked, setDepositChecked] = useState(false);

  const handleFile = (setter) => (file) => {
    setError('');
    if (file && (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 10 * 1024 * 1024)) {
      setError('Choisis une image JPG ou PNG de moins de 10 Mo.');
      return;
    }
    setter(file);
  };

  async function advance() {
    if (!/^\d{1,10}$/.test(accountId.trim())) return setError('Saisis un ID de compte valide (1 à 10 chiffres).');
    if (!signupImage) return setError("Ajoute ta capture d'inscription.");
    setError(''); setChecking(true);
    try {
      const result = await verifyPromoImage(signupImage, promoCode);
      if (result.ok) setStep(2); else setError(result.message);
    } catch { setError('La lecture locale a échoué. Réessaie avec une capture JPG ou PNG plus nette.'); }
    finally { setChecking(false); }
  }

  async function checkDeposit() {
    if (!depositImage) return setError('Ajoute une capture de ton dépôt pour continuer.');
    setError(''); setChecking(true);
    try {
      const result = await verifyDepositImage(depositImage);
      if (result.ok) setDepositChecked(true); else setError(result.message);
    } catch { setError('La lecture locale a échoué. Réessaie avec une capture plus nette.'); }
    finally { setChecking(false); }
  }

  return <div className="verification-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="verification-dialog" role="dialog" aria-modal="true" aria-labelledby="verification-title">
      <button className="verification-close" type="button" onClick={onClose} aria-label="Fermer">×</button>
      <div className="verification-heading"><span className="verification-sparkle">✨</span><div className="verification-title"><h2 id="verification-title">Vérification du compte</h2><p>Étape {step} sur 2</p></div><span className="verification-dots"><i className={step === 1 ? 'active' : ''} /><i className={step === 2 ? 'active' : ''} /></span></div>
      <div className="verification-progress"><span className={`verification-step ${step === 1 ? 'current' : 'done'}`}>1</span><strong>Inscription</strong><span className="verification-track"><span style={{ width: step === 2 ? '100%' : '0%' }} /></span><span className={`verification-step ${step === 2 ? 'current' : ''}`}>2</span><strong>Dépôt</strong></div>
      <div className="verification-card">
        {step === 1 ? <>
          <h3>📝 Ton inscription</h3><p className="verification-copy">Ajoute une capture nette de l’écran d’inscription où le code promo <strong>{promoCode}</strong> apparaît. Saisis aussi l’ID de ton compte.</p>
          <label className="verification-label" htmlFor="verification-account-id">ID de ton compte</label><input id="verification-account-id" className="verification-input" inputMode="numeric" autoComplete="off" placeholder="Ex : 1331268109" value={accountId} onChange={(event) => { setAccountId(event.target.value.replace(/\D/g, '').slice(0, 10)); setError(''); }} />

          {showLocalExamples && <details className="verification-example">
            <summary>Voir un exemple</summary>
            <img src="/inscription.jpeg" alt="Exemple de capture avec le code promo" loading="lazy" />
          </details>}
<UploadField label="Ajouter ma capture d'inscription" file={signupImage} onChange={handleFile(setSignupImage)} />
          {error && <p className="verification-error" role="alert">{error}</p>}<button className="verification-submit" type="button" onClick={advance} disabled={checking}>{checking ? 'Analyse de la capture…' : 'Vérifier ma capture ✨'}</button>
        </> : <>
          <h3>💰 Ton dépôt</h3><p className="verification-copy">Ajoute une capture lisible du dépôt effectué, avec le montant et la transaction visibles.</p>

          {showLocalExamples && <details className="verification-example">
            <summary>Voir un exemple</summary>
            <img src="/depot.jpeg" alt="Exemple de capture de depot" loading="lazy" />
          </details>}
<UploadField label="Ajouter ma capture de dépôt" file={depositImage} onChange={(file) => { setDepositChecked(false); handleFile(setDepositImage)(file); }} />
          {error && <p className="verification-error" role="alert">{error}</p>}
          {depositChecked ? <><p className="verification-ready" role="status">✓ Les deux captures ont été reconnues. Tu peux accéder au bot.</p><button className="verification-submit" type="button" onClick={() => { setChecking(true); Promise.resolve(onVerified(accountId)).catch(() => setError('La vérification du compte a échoué. Réessaie.')).finally(() => setChecking(false)); }} disabled={checking}>{checking ? 'Ouverture du bot…' : 'Continuer vers le bot'}</button></> : <button className="verification-submit" type="button" onClick={checkDeposit} disabled={checking}>{checking ? 'Analyse de la capture…' : 'Vérifier ma capture de dépôt ✨'}</button>}
          <button className="verification-secondary" type="button" onClick={() => { setStep(1); setError(''); }}>← Retour à l’inscription</button>
        </>}
        <p className="verification-privacy">🔒 Tes images sont lues sur ton appareil et ne sont pas envoyées au serveur.</p>
      </div>
    </section>
  </div>;
}
