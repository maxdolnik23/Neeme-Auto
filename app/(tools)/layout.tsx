import type { Metadata } from 'next';
import { fonts } from '@/lib/fonts';
import '../globals.css';

// Admin and the review flow: Estonian only, never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="et" className={fonts}>
      <body>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
