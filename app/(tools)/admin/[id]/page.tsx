import { headers } from 'next/headers';
import { isAdmin } from '@/lib/guard';
import { notFound } from 'next/navigation';
import CarEditor from '@/components/CarEditor';
import { getCars } from '@/lib/cars';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin', robots: { index: false } };

export default async function EditCar({ params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(await headers())) notFound(); // second lock, behind the middleware
  const { id } = await params;
  const car = id === 'uus' ? null : getCars().find((c) => c.id === id);
  if (id !== 'uus' && !car) notFound();
  return (
    <div className="admin wrap">
      <p className="label">Haldus</p>
      <h1 style={{ marginBottom: 32 }}>{car ? `${car.make} ${car.model}` : 'Uus auto'}</h1>
      <CarEditor initial={car ?? null} />
    </div>
  );
}
