import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import useLibrary from "../hooks/useLibrary";
import useDemoSession from "../hooks/useDemoSession";
import Icon from "./Icon";
import ProfileAvatar from "./ProfileAvatar";
import { DEMO_PROFILES } from "../context/DemoSessionContext";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const menu = useRef(null);
  const profileButton = useRef(null);
  const { profile, chooseProfile, signOut, sessionWarning } = useDemoSession();
  const navigate = useNavigate();
  const { savedIds } = useLibrary();
  // DEMO: The header count comes directly from the shared saved list.
  const savedCount = savedIds.length;

  useEffect(() => {
    if (!profileOpen) return;
    function dismissOutside(event) {
      if (!menu.current?.contains(event.target)) setProfileOpen(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [profileOpen]);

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
          <div
            className="profile-menu"
            ref={menu}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setProfileOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && profileOpen) {
                setProfileOpen(false);
                profileButton.current.focus();
              }
            }}
          >
            <button
              className="profile-toggle"
              ref={profileButton}
              type="button"
              aria-label={`Profile: ${profile.name}`}
              aria-expanded={profileOpen}
              aria-controls={profileOpen ? "profile-options" : undefined}
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <ProfileAvatar profile={profile} compact />
              <span className="profile-chevron" aria-hidden="true">
                ▾
              </span>
            </button>
            {profileOpen && (
              <div className="profile-options" id="profile-options">
                <p>{profile.name}</p>
                {DEMO_PROFILES.filter((item) => item.id !== profile.id).map(
                  (item) => (
                    <button
                      type="button"
                      className="profile-switch"
                      key={item.id}
                      onClick={() => {
                        profileButton.current.focus();
                        closeMenu();
                        chooseProfile(item.id);
                      }}
                    >
                      <ProfileAvatar profile={item} compact />
                      {item.name}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    signOut();
                    navigate("/sign-in", { replace: true });
                  }}
                >
                  Sign out
                </button>
                {sessionWarning && <p>{sessionWarning}</p>}
              </div>
            )}
          </div>
        ) : (
          <Link
            className="button button-red signin-button"
            to="/sign-in"
            onClick={closeMenu}
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
