import { createContext, useCallback, useEffect, useState } from "react";

export const INTRO_SEEN_KEY = "notflix-cinema-opening-seen";
export const DEMO_PROFILE_KEY = "notflix-demo-profile";
export const DEMO_PROFILES = [
  { id: "snack-club", name: "Snack Club", color: "red" },
  { id: "plot-twist", name: "Plot Twist", color: "blue" },
  { id: "just-looking", name: "Just Looking", color: "gold" },
];
export const DemoSessionContext = createContext(null);

function readProfile() {
  try {
    const id = sessionStorage.getItem(DEMO_PROFILE_KEY);
    return DEMO_PROFILES.find((profile) => profile.id === id) ?? null;
  } catch {
    return null;
  }
}

function hasSeenOpening() {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

export function DemoSessionProvider({ children }) {
  const [openingSeen, setOpeningSeen] = useState(hasSeenOpening);
  const [profile, setProfile] = useState(readProfile);
  const [sessionWarning, setSessionWarning] = useState("");
  useEffect(() => {
    try {
      if (profile) sessionStorage.setItem(DEMO_PROFILE_KEY, profile.id);
      else sessionStorage.removeItem(DEMO_PROFILE_KEY);
    } catch {
      setSessionWarning("Your demo profile will last only for this visit.");
    }
  }, [profile]);

  const finishOpening = useCallback(() => {
    setOpeningSeen(true);
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // The current app session still remembers that the opening finished.
    }
  }, []);

  function chooseProfile(id) {
    const next = DEMO_PROFILES.find((item) => item.id === id);
    if (!next) return;
    setProfile(next);
  }
  function signOut() {
    setProfile(null);
  }
  return (
    <DemoSessionContext.Provider
      value={{
        profile,
        openingSeen,
        finishOpening,
        sessionWarning,
        chooseProfile,
        signOut,
      }}
    >
      {children}
    </DemoSessionContext.Provider>
  );
}
