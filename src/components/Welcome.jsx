import { Link } from "react-router-dom";
import useDemoSession from "../hooks/useDemoSession";
import Icon from "./Icon";
const posters = [
  "no-weigh-home",
  "jurassic-parking",
  "breadfather",
  "fatman-begins",
  "breaking-bread",
  "hallway-nine",
  "iron-deficiency-man",
  "pretty-good-man",
  "dark-snack",
  "monday",
  "pirates-cafeteria",
  "doctor-kinda-weird",
];
export default function Welcome() {
  const { openSignIn } = useDemoSession();
  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <div className="poster-wall" aria-hidden="true">
        {posters.map((slug) => (
          <img
            key={slug}
            src={`${import.meta.env.BASE_URL}images/posters/${slug}.jpg`}
            alt=""
            width="240"
            height="360"
          />
        ))}
      </div>
      <div className="welcome-content">
        <p className="eyebrow">Seriously unserious cinema</p>
        <h1 id="welcome-title">
          Your next bad
          <br />
          decision starts here.
        </h1>
        <p className="welcome-tagline">
          Big movies. Small budgets. Absolutely no Oscars.
        </p>
        <p className="welcome-note">
          28 fictional originals. Zero subscriptions.
        </p>
        <button
          className="button button-red welcome-start"
          type="button"
          onClick={openSignIn}
        >
          Start the demo <Icon name="arrow" />
        </button>
        <Link className="welcome-browse" to="/browse">
          Browse titles <Icon name="right" />
        </Link>
      </div>
      <div className="welcome-bottom">
        <span>MADE UP MOVIES.</span>
        <span>VERY REAL BAD TASTE.</span>
      </div>
    </section>
  );
}
