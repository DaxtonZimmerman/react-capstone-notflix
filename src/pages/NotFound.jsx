import { Link } from "react-router-dom";
import PageIntro from "../components/PageIntro";

export default function NotFound() {
  return (
    <PageIntro label="Wrong screen" title="Page not found">
      <p>This page is not in the collection.</p>
      <Link className="button button-primary" to="/">
        Back to home
      </Link>
    </PageIntro>
  );
}
