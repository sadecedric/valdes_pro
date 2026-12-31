'use client';

import { useState } from 'react';

export default function CaptureReminder() {
  const [open, setOpen] = useState(true);

  if (!open) return null;

  return (
    <div className="capture-reminder-backdrop">
      <section className="capture-reminder" role="dialog" aria-modal="true" aria-labelledby="capture-reminder-title">
        <span className="capture-reminder-icon" aria-hidden="true">📸</span>
        <h2 id="capture-reminder-title">N’oubliez pas vos captures d’écran</h2>
        <p>Lors de votre inscription, pensez à garder ces deux captures :</p>
        <ul>
          <li>La page d’inscription où le code promo <strong>ZEL55</strong> est renseigné.</li>
          <li>La preuve du dépôt effectué.</li>
        </ul>
        <p>Ces captures serviront à vérifier votre compte pour vous donner accès au bot de prédiction.</p>
        <button type="button" onClick={() => setOpen(false)}>J’ai compris</button>
      </section>
    </div>
  );
}
