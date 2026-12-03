const navItems = [
  { name: "About", href: "#about" },
  { name: "Experience", href: "#experience" },
  { name: "Publications", href: "#research" },
  { name: "Writing", href: "/writing" },
  { name: "Body", href: "/body" },
  { name: "News", href: "#news" },
  { name: "Service", href: "#reviewer" },
  { name: "Contact", href: "#contact" },
];

/** A single centered line of plain text links at the top of the page. */
export function Navigation() {
  return (
    <nav className="text-center mb-12" data-testid="navbar">
      <ul className="inline-flex flex-wrap justify-center gap-x-5 gap-y-1 text-[0.95rem]">
        {navItems.map((item) => (
          <li key={item.name}>
            <a href={item.href} className="link-quiet" data-testid={`link-nav-${item.name.toLowerCase()}`}>
              {item.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
