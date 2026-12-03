/** Shared chrome for /writing routes: the same ivory page as the rest of the site. */
export default function WritingLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen">{children}</div>;
}
