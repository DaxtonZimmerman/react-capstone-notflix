import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import useLibrary from "../hooks/useLibrary";
import useDemoSession from "../hooks/useDemoSession";
import DemoAccess from "../components/DemoAccess";

export default function MainLayout() {
  const { storageWarning } = useLibrary();
  const { screen } = useDemoSession();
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
      {screen && <DemoAccess />}
    </div>
  );
}
