import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <header className="site-header">
      <Link
        className="brand"
        to="/"
        aria-label="NOTFLIX home"
        onClick={closeMenu}
      >
        NOTFLIX
      </Link>
      <button
        className="menu-toggle"
        type="button"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls="main-navigation"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? "Close" : "Menu"}
      </button>
      <nav
        id="main-navigation"
        className={isOpen ? "navigation-links is-open" : "navigation-links"}
        aria-label="Main navigation"
      >
        <NavLink to="/" end onClick={closeMenu}>
          Home
        </NavLink>
        <NavLink to="/browse" onClick={closeMenu}>
          Browse
        </NavLink>
        <NavLink to="/my-list" onClick={closeMenu}>
          My List
        </NavLink>
      </nav>
    </header>
  );
}
