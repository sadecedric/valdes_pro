import Link from 'next/link';

export default function PredictorVideoPage() {
  return (
    <main className="predictor-video-page">
      <header className="predictor-video-header">
        <Link href="/" aria-label="Retour au chat" className="predictor-back">←</Link>
        <h1>Comment avoir le bot de prédiction ?</h1>
      </header>
      <div className="predictor-video-stage">
        <video
          className="predictor-video"
          controls
          playsInline
          preload="metadata"
        >
          <source src="/video-tiktok.mp4" type="video/mp4" />
          Votre navigateur ne prend pas en charge la lecture de cette vidéo.
        </video>
      </div>
    </main>
  );
}
