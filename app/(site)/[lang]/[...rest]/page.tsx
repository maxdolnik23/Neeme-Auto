import { notFound } from 'next/navigation';

// Any unknown path inside a language: a real 404 with the site's own not-found page.
export default function Rest() {
  notFound();
}
