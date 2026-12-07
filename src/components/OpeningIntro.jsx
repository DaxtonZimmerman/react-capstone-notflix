import { useEffect } from "react";

export const INTRO_DURATION = 6200;

const faces = ["front", "back", "left", "right", "top", "bottom"];

export default function OpeningIntro({ playing, onFinish }) {
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(onFinish, INTRO_DURATION);
    return () => window.clearTimeout(timer);
  }, [playing, onFinish]);

  return (
    <div className="cinema-scene" aria-hidden="true">
      <div className="cinema-light" />
      <div className="cinema-track" />
      <div className="cinema-portrait">
        <div className="cinema-camera">
          <div className="cinema-letter">
            {["left", "diagonal", "right"].map((bar) => (
              <span className={`cinema-bar cinema-bar-${bar}`} key={bar}>
                {faces.map((face) => (
                  <span
                    className={`cinema-face cinema-face-${face}`}
                    key={face}
                  />
                ))}
              </span>
            ))}
          </div>
        </div>
        <span className="cinema-wordmark">NOTFLIX</span>
      </div>
    </div>
  );
}
