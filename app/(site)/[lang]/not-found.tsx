import Link from 'next/link';

// Rendered inside the [lang] layout. The language isn't passed to not-found pages, so this one is bilingual-light:
// Estonian first, with the English line under it.
export default function NotFound() {
  return (
    <section className="section page-top nf">
      <div className="wrap">
        <p className="label eyebrow">404</p>
        <h1 className="page-h">Seda lehte <span className="serif">ei leitud.</span></h1>
        <p className="lead">Võib-olla on auto juba müüdud. Vaata, mis on praegu müügis. <span lang="en">Page not found.</span></p>
        <Link className="btn btn-solid" href="/autod" style={{ marginTop: 28 }}>Vaata autosid <span className="arrow" aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}
