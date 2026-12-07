import { useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DEMO_PROFILES } from "../context/DemoSessionContext";
import useDemoSession from "../hooks/useDemoSession";
import Icon from "./Icon";
import ProfileAvatar from "./ProfileAvatar";

export default function DemoAccess() {
  const { closeScreen, chooseProfile, sessionWarning } = useDemoSession();
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [pin, setPin] = useState("");
  const [hasError, setHasError] = useState(false);
  const dialog = useRef(null);
  const navigate = useNavigate();

  useLayoutEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (typeof element.showModal === "function") element.showModal();
    else element.setAttribute("open", "");

    return () => {
      if (element.open && typeof element.close === "function") element.close();
      else element.removeAttribute("open");
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected)
        previousFocus.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    if (selectedProfile) dialog.current.querySelector("#demo-pin").focus();
  }, [selectedProfile]);

  function selectProfile(profile) {
    setSelectedProfile(profile);
    setPin("");
    setHasError(false);
  }

  function backToProfiles() {
    const previousChoice = selectedProfile.id;
    setSelectedProfile(null);
    setPin("");
    setHasError(false);
    requestAnimationFrame(() => {
      dialog.current
        ?.querySelector(`[data-profile="${previousChoice}"]`)
        ?.focus();
    });
  }

  function handleSignIn(event) {
    event.preventDefault();
    if (!/^\d{4}$/.test(pin)) {
      setHasError(true);
      dialog.current.querySelector("#demo-pin").focus();
      return;
    }

    // Only the sample profile ID leaves this form.
    setPin("");
    chooseProfile(selectedProfile.id);
    navigate("/");
  }

  function keepFocusInDialog(event) {
    if (event.key !== "Tab") return;
    const controls = dialog.current.querySelectorAll("button, input");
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
      className={`access-dialog ${selectedProfile ? "pin-dialog" : "profile-dialog"}`}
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
      {selectedProfile ? (
        <div className="pin-content">
          <ProfileAvatar profile={selectedProfile} compact />
          <h2 id="access-title">Enter demo PIN</h2>
          <p className="access-intro" id="demo-pin-note">
            Use any four digits to open {selectedProfile.name}.
          </p>
          <form onSubmit={handleSignIn} noValidate>
            <label htmlFor="demo-pin">Demo PIN</label>
            <input
              id="demo-pin"
              inputMode="numeric"
              autoComplete="off"
              spellCheck={false}
              placeholder="0000"
              value={pin}
              onChange={(event) => {
                setPin(event.target.value);
                setHasError(false);
              }}
              aria-invalid={hasError}
              aria-describedby={
                hasError ? "demo-pin-note demo-pin-error" : "demo-pin-note"
              }
            />
            {hasError && (
              <p className="form-error" id="demo-pin-error" role="alert">
                Enter exactly four digits.
              </p>
            )}
            <button className="button button-red" type="submit">
              Continue
            </button>
          </form>
          <button
            className="profile-back"
            type="button"
            onClick={backToProfiles}
          >
            <Icon name="left" /> Back to profiles
          </button>
        </div>
      ) : (
        <div className="profile-content">
          <h2 id="access-title">Who’s watching?</h2>
          <div className="profile-choices">
            {DEMO_PROFILES.map((profile) => (
              <button
                type="button"
                className="profile-choice"
                data-profile={profile.id}
                key={profile.id}
                onClick={() => selectProfile(profile)}
              >
                <ProfileAvatar profile={profile} />
                <span>{profile.name}</span>
              </button>
            ))}
          </div>
          <p className="access-footnote">
            Demo profiles share this browser’s My List and reviews.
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
