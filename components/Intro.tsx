import Logo from './Logo';

/** The logo for a moment on the first page of a visit (html.intro, set in the layout's head script). CSS only. */
export default function Intro() {
  return (
    <div className="intro-screen" aria-hidden="true">
      <Logo className="intro-logo" />
    </div>
  );
}
