import { useEffect } from "react";
import { Outlet, useLocation, useMatch } from "react-router-dom";
import Navigation from "../components/Navigation";
import Footer from "../components/Footer";
import useLibrary from "../hooks/useLibrary";

export default function MainLayout() {
  const { storageWarning } = useLibrary();
  const { pathname } = useLocation();
  const isSignIn = useMatch("/sign-in");
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  if (isSignIn) return <Outlet />;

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
        {/* DEMO: The matched page appears here inside the shared layout. */}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
