import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import useLibrary from "../hooks/useLibrary";
import useDemoSession from "../hooks/useDemoSession";
import Icon from "./Icon";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { profile, openSignIn, openProfiles, signOut, sessionWarning } =
    useDemoSession();
  const navigate = useNavigate();
  const { savedIds } = useLibrary();
  const savedCount = savedIds.length;

  function closeMenu() {
    setIsOpen(false);
    setProfileOpen(false);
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
          My List{" "}
          <span className="saved-count" aria-live="polite">
            {savedCount}
          </span>
        </NavLink>
      </nav>
      <div className="header-tools">
        <Link
          className="header-search"
          to="/browse"
          aria-label="Search the catalog"
          onClick={closeMenu}
        >
          <Icon name="search" />
        </Link>
        <span className="demo-tag">Parody demo</span>
        {profile ? (
          <div className="profile-menu">
            <button
              className="profile-toggle"
              type="button"
              aria-label={`Profile: ${profile.name}`}
              aria-expanded={profileOpen}
              aria-controls="profile-options"
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <span
                className={`profile-avatar small-avatar avatar-${profile.color}`}
                aria-hidden="true"
              >
                {profile.initial}
              </span>
              <span className="profile-name">{profile.name}</span>
              <span aria-hidden="true">▾</span>
            </button>
            {profileOpen && (
              <div className="profile-options" id="profile-options">
                <p>Demo profile · {profile.name}</p>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    openProfiles();
                  }}
                >
                  Switch profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    signOut();
                    navigate("/");
                  }}
                >
                  Sign out
                </button>
                {sessionWarning && <p>{sessionWarning}</p>}
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            className="button button-red signin-button"
            onClick={() => {
              closeMenu();
              openSignIn();
            }}
          >
            Sign in
          </button>
        )}
      </div>
    </header>
  );
}
