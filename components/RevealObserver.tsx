'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Adds .is-in to every .rv element once it scrolls into view. One observer for the whole page. */
export default function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    );
    const scan = () => document.querySelectorAll('.rv:not(.is-in)').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan); // cards added by filters get observed too
    mo.observe(document.body, { childList: true, subtree: true });
    return () => (io.disconnect(), mo.disconnect());
  }, [pathname]);
  return null;
}
