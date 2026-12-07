import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <img
        className="hero-image"
        src={`${import.meta.env.BASE_URL}images/banners/no-weigh-home.jpg`}
        alt="An unprepared rooftop hero with a pizza and a questionable escape plan"
        fetchPriority="high"
      />
      <div className="hero-content">
        <p className="eyebrow">A NOTFLIX original</p>
        <h1 id="hero-title">
          <span>No Weigh</span> <span>Home</span>
        </h1>
        <p className="hero-description">
          He saved the last slice. Now he has to save himself. One extremely
          unprepared hero swings into a multiverse of delivery fees.
        </p>
        <Link className="button button-primary" to="/browse">
          Browse titles
        </Link>
        <p className="hero-note">
          Big movies. Small budgets. Absolutely no Oscars.
        </p>
      </div>
    </section>
  );
}
