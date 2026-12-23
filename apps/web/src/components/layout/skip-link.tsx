/** First stop for keyboard and screen-reader users: jumps past the menu to <main id="main">. Hidden until focused. */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="fixed left-4 top-3 z-[80] -translate-y-20 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-white shadow-lg transition-transform focus:translate-y-0 motion-reduce:transition-none"
    >
      Skip to main content
    </a>
  );
}
