import { useParams } from "react-router-dom";
import PageIntro from "../components/PageIntro";

export default function MovieDetails() {
  const { slug } = useParams();

  return (
    <PageIntro label="A closer look" title="Movie details">
      <p>Title address: {slug}</p>
    </PageIntro>
  );
}
