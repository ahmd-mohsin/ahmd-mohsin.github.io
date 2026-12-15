const navItems = [
  { name: "Research", href: "#research-interests" },
  { name: "Experience", href: "#experience" },
  { name: "Writing", href: "#writing" },
  { name: "Body", href: "/body" },
  { name: "Contact", href: "#contact" },
];

export function Navigation() {
  return (
    <nav className="site-nav" aria-label="Main navigation" data-testid="navbar">
      <a href="#about" className="nav-mark shrink-0" aria-label="Ahmed Mohsin, about">am.</a>
      <ul className="flex flex-wrap justify-end gap-x-5 gap-y-1 text-label">
        {navItems.map((item) => (
          <li key={item.name}>
            <a href={item.href} className="link-quiet inline-flex min-h-[36px] items-center" data-testid={`link-nav-${item.name.toLowerCase()}`}>
              {item.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
