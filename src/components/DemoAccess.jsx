import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DEMO_PROFILES } from "../context/DemoSessionContext";
import useDemoSession from "../hooks/useDemoSession";
import Icon from "./Icon";

export default function DemoAccess() {
  const { screen, closeScreen, openProfiles, chooseProfile, sessionWarning } =
    useDemoSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const dialog = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!element.open && typeof element.showModal === "function")
      element.showModal();
    else element.setAttribute("open", "");
    return () => {
      if (element.open && typeof element.close === "function") element.close();
      else element.removeAttribute("open");
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  function handleSignIn(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      nextErrors.email = "Enter a made-up email, like demo@notflix.local.";
    if (password.trim().length < 4)
      nextErrors.password =
        "Use any made-up password with at least 4 characters.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    // Both fields are discarded. Only a predefined profile ID can be stored.
    setEmail("");
    setPassword("");
    setShowPassword(false);
    openProfiles();
  }
  function selectProfile(id) {
    chooseProfile(id);
    navigate("/");
  }

  function keepFocusInDialog(event) {
    if (event.key !== "Tab") return;
    const controls = dialog.current.querySelectorAll(
      "button:not([disabled]), input:not([disabled])",
    );
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  return (
    <dialog
      ref={dialog}
      className={`access-dialog ${screen === "profiles" ? "profile-dialog" : ""}`}
      aria-labelledby="access-title"
      onKeyDown={keepFocusInDialog}
      onCancel={(event) => {
        event.preventDefault();
        closeScreen();
      }}
    >
      <button
        className="close-dialog"
        aria-label="Close demo sign-in"
        onClick={closeScreen}
        type="button"
      >
        <Icon name="close" />
      </button>
      {screen === "signin" ? (
        <div className="signin-content">
          <p className="eyebrow">Your next bad decision</p>
          <h2 id="access-title">Sign in.</h2>
          <p className="access-intro" id="demo-signin-note">
            A pretend account for a very real movie obsession. Demo only—use
            made-up details.
          </p>
          <form
            noValidate
            onSubmit={handleSignIn}
            aria-describedby="demo-signin-note"
          >
            <div className="access-field">
              <label htmlFor="demo-email">Demo email</label>
              <input
                id="demo-email"
                type="email"
                autoComplete="off"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="demo@notflix.local"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "demo-email-error" : undefined}
              />
              {errors.email && (
                <p className="form-error" id="demo-email-error" role="alert">
                  {errors.email}
                </p>
              )}
            </div>
            <div className="access-field">
              <label htmlFor="demo-password">Made-up password</label>
              <div className="password-field">
                <input
                  id="demo-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="off"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Anything with 4+ characters"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "demo-password-error" : undefined
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? "Hide made-up password"
                      : "Show made-up password"
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password && (
                <p className="form-error" id="demo-password-error" role="alert">
                  {errors.password}
                </p>
              )}
            </div>
            <button className="button button-red" type="submit">
              Sign in to demo
            </button>
          </form>
          <p className="access-or">or skip the form</p>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => {
              setEmail("");
              setPassword("");
              openProfiles();
            }}
          >
            Use a demo profile
          </button>
          <p className="access-footnote">
            No account is created. Email and password are never sent or saved.
          </p>
        </div>
      ) : (
        <div className="profile-content">
          <p className="eyebrow">Good taste is optional</p>
          <h2 id="access-title">Who’s watching?</h2>
          <p className="access-intro">Pick your movie-night personality.</p>
          <div className="profile-choices">
            {DEMO_PROFILES.map((item) => (
              <button
                type="button"
                className="profile-choice"
                key={item.id}
                onClick={() => selectProfile(item.id)}
              >
                <span
                  className={`profile-avatar avatar-${item.color}`}
                  aria-hidden="true"
                >
                  <span>{item.initial}</span>
                  <i />
                </span>
                <span>{item.name}</span>
              </button>
            ))}
          </div>
          <p className="access-footnote">
            Demo profiles share this browser’s My List and reviews. They do not
            create separate accounts.
          </p>
          {sessionWarning && (
            <p className="session-warning" role="status">
              {sessionWarning}
            </p>
          )}
        </div>
      )}
    </dialog>
  );
}
