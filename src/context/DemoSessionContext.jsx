import { createContext, useEffect, useState } from "react";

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

export function DemoSessionProvider({ children }) {
  const [profile, setProfile] = useState(readProfile);
  const [signInOpen, setSignInOpen] = useState(false);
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
    setSignInOpen(false);
  }
  function signOut() {
    setProfile(null);
    setSignInOpen(false);
  }
  return (
    <DemoSessionContext.Provider
      value={{
        profile,
        signInOpen,
        sessionWarning,
        chooseProfile,
        signOut,
        openSignIn: () => setSignInOpen(true),
        closeScreen: () => setSignInOpen(false),
      }}
    >
      {children}
    </DemoSessionContext.Provider>
  );
}
