import { useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DEMO_PROFILES } from "../context/DemoSessionContext";
import useDemoSession from "../hooks/useDemoSession";
import Icon from "./Icon";
import ProfileAvatar from "./ProfileAvatar";
import OpeningIntro, { INTRO_DURATION } from "./OpeningIntro";
import "./demo-access.css";

export default function DemoAccess() {
  const { chooseProfile, sessionWarning, openingSeen, finishOpening } =
    useDemoSession();
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [pin, setPin] = useState("");
  const [hasError, setHasError] = useState(false);
  const heading = useRef(null);
  const pinInput = useRef(null);
  const lastChoice = useRef(null);
  const profileChoices = useRef(null);
  const navigate = useNavigate();

  useLayoutEffect(() => {
    if (!openingSeen) return;
    if (selectedProfile) pinInput.current.focus();
    else {
      const previousChoice = profileChoices.current?.querySelector(
        `[data-profile="${lastChoice.current}"]`,
      );
      (previousChoice ?? heading.current)?.focus({ preventScroll: true });
    }
  }, [openingSeen, selectedProfile]);

  function selectProfile(profile) {
    lastChoice.current = profile.id;
    setSelectedProfile(profile);
    setPin("");
    setHasError(false);
  }

  function backToProfiles() {
    setSelectedProfile(null);
    setPin("");
    setHasError(false);
  }

  function handleSignIn(event) {
    event.preventDefault();
    if (!/^[0-9]{4}$/.test(pin)) {
      setHasError(true);
      pinInput.current.focus();
      return;
    }

    chooseProfile(selectedProfile.id);
    navigate("/", { replace: true });
  }

  return (
    <main
      className={`cinema-entry${openingSeen ? " is-ready" : " is-opening"}`}
      style={{ "--intro-duration": `${INTRO_DURATION}ms` }}
      aria-label={openingSeen ? "NOTFLIX demo sign-in" : "NOTFLIX opening"}
    >
      <OpeningIntro playing={!openingSeen} onFinish={finishOpening} />
      {openingSeen ? (
        <div className="cinema-access">
          {selectedProfile ? (
            <div className="pin-content">
              <ProfileAvatar profile={selectedProfile} compact />
              <h1>Enter demo PIN</h1>
              <p className="access-intro" id="demo-pin-note">
                Use any four digits to open {selectedProfile.name}.
              </p>
              <form onSubmit={handleSignIn} noValidate>
                <label htmlFor="demo-pin">Demo PIN</label>
                <input
                  ref={pinInput}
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
                <button className="button access-continue" type="submit">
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
              <h1 ref={heading} tabIndex={-1}>
                Who’s watching?
              </h1>
              <p className="access-intro">Pick a profile to start the demo.</p>
              <div className="profile-choices" ref={profileChoices}>
                {DEMO_PROFILES.map((profile) => (
                  <button
                    type="button"
                    className="profile-choice"
                    key={profile.id}
                    data-profile={profile.id}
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
          <Link className="access-guest" to="/browse">
            Browse as guest <Icon name="arrow" />
          </Link>
        </div>
      ) : (
        <p className="visually-hidden" role="status">
          The NOTFLIX opening is playing.
        </p>
      )}
    </main>
  );
}
