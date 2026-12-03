/** Shared chrome for /papers routes: the same ivory page as the rest of the site. */
export default function PapersLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen">{children}</div>;
}
