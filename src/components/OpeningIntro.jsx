import { useLayoutEffect, useRef } from "react";

export const INTRO_SEEN_KEY = "notflix-opening-seen";
const INTRO_DURATION = 2100;

export function shouldSkipOpening() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    return true;
  }
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

export default function OpeningIntro({ onFinish }) {
  const dialog = useRef(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    if (typeof element.showModal === "function") element.showModal();
    else element.setAttribute("open", "");

    const timer = window.setTimeout(onFinish, INTRO_DURATION);
    return () => {
      window.clearTimeout(timer);
      if (element.open && typeof element.close === "function") element.close();
      else element.removeAttribute("open");
      if (previousFocus?.isConnected)
        previousFocus.focus({ preventScroll: true });
    };
  }, [onFinish]);

  return (
    <dialog
      className="opening-intro"
      aria-label="NOTFLIX opening animation"
      ref={dialog}
      style={{ "--intro-duration": `${INTRO_DURATION}ms` }}
      onCancel={(event) => {
        event.preventDefault();
        onFinish();
      }}
    >
      <div className="opening-visual" aria-hidden="true">
        <div className="opening-beam" />
        <div className="opening-frame">
          <span className="opening-letter">N</span>
        </div>
        <span className="opening-wordmark">NOTFLIX</span>
      </div>
      <button className="opening-skip" type="button" onClick={onFinish}>
        Skip intro
      </button>
    </dialog>
  );
}
