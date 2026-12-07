import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import useLibrary from "../hooks/useLibrary";
import useDemoSession from "../hooks/useDemoSession";
import DemoAccess from "../components/DemoAccess";
import OpeningIntro, {
  INTRO_SEEN_KEY,
  shouldSkipOpening,
} from "../components/OpeningIntro";

export default function MainLayout() {
  const { storageWarning } = useLibrary();
  const { signInOpen } = useDemoSession();
  const [introSeen, setIntroSeen] = useState(shouldSkipOpening);
  const finishIntro = useCallback(() => {
    setIntroSeen(true);
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // The current app session still remembers the dismissal.
    }
  }, []);
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return (
    <div className={`app-layout ${pathname === "/" ? "home-layout" : ""}`}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Navigation />
      {storageWarning && (
        <p className="storage-warning" role="alert">
          {storageWarning}
        </p>
      )}
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      {pathname === "/" && !introSeen && !signInOpen && (
        <OpeningIntro onFinish={finishIntro} />
      )}
      {signInOpen && <DemoAccess />}
    </div>
  );
}
