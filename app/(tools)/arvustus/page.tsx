import type { Metadata } from 'next';
import ReviewForm from '@/components/ReviewForm';

export const metadata: Metadata = { title: 'Tagasiside', robots: { index: false, follow: false } };

/** Target of the QR card left in each sold car. */
export default function Review() {
  return (
    <section className="review">
      <div className="review-card">
        <p className="label eyebrow">Tagasiside · Nemm Autokeskus</p>
        <h1 className="review-h">Kuidas ostukogemus läks?</h1>
        <p className="muted" style={{ marginBottom: 28 }}>Kaks klõpsu. Neeme loeb iga vastuse ise läbi.</p>
        <ReviewForm />
      </div>
    </section>
  );
}
