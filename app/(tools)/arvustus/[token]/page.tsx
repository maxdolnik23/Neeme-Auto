import type { Metadata } from 'next';
import ReviewForm from '@/components/ReviewForm';
import { getRequests } from '@/lib/reviews';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Tagasiside', robots: { index: false, follow: false } };

/** Personal review link from the email/SMS. /arvustus/x without a known token still works, as a generic form. */
export default async function PersonalReview({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const row = getRequests().find((r) => r.token === token);
  return (
    <section className="review">
      <div className="review-card">
        <p className="label eyebrow">Tagasiside · {row?.car || 'Nemm Autokeskus'}</p>
        <h1 className="review-h">{row?.name ? `Tere, ${row.name.split(' ')[0]}.` : 'Tere.'} Kuidas läks?</h1>
        <p className="muted" style={{ marginBottom: 28 }}>Kaks klõpsu. Neeme loeb iga vastuse ise läbi.</p>
        {row?.ratedAt ? <p className="form-ok">Sinu tagasiside on juba kirjas. Aitäh.</p> : <ReviewForm token={row?.token} name={row?.name} />}
      </div>
    </section>
  );
}
