import { createContext, useEffect, useState } from "react";

export const DEMO_PROFILE_KEY = "notflix-demo-profile";
export const DEMO_PROFILES = [
  { id: "snack-club", name: "Snack Club", color: "red", initial: "S" },
  { id: "plot-twist", name: "Plot Twist", color: "blue", initial: "P" },
  { id: "just-looking", name: "Just Looking", color: "gold", initial: "J" },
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

export function DemoSessionProvider({ children }) {
  const [profile, setProfile] = useState(readProfile);
  const [screen, setScreen] = useState(null);
  const [sessionWarning, setSessionWarning] = useState("");
  useEffect(() => {
    try {
      if (profile) sessionStorage.setItem(DEMO_PROFILE_KEY, profile.id);
      else sessionStorage.removeItem(DEMO_PROFILE_KEY);
    } catch {
      setSessionWarning("Your demo profile will last only for this visit.");
    }
  }, [profile]);

  function chooseProfile(id) {
    const next = DEMO_PROFILES.find((item) => item.id === id);
    if (!next) return;
    setProfile(next);
    setScreen(null);
  }
  function signOut() {
    setProfile(null);
    setScreen(null);
  }
  return (
    <DemoSessionContext.Provider
      value={{
        profile,
        screen,
        sessionWarning,
        chooseProfile,
        signOut,
        openSignIn: () => setScreen("signin"),
        openProfiles: () => setScreen("profiles"),
        closeScreen: () => setScreen(null),
      }}
    >
      {children}
    </DemoSessionContext.Provider>
  );
}
