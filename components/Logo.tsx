/** Neeme's own Nemm Autokeskus logo, taken from his original artwork and recoloured white with the red centre for the dark site. */
export default function Logo({ className = '', title }: { className?: string; title?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`logo ${className}`} src="/brand/nemm-logo.png" width={246} height={123} alt={title ?? ''} />;
}
