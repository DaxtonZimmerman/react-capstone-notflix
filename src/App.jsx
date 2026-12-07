import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import Browse from "./pages/Browse";
import MovieDetails from "./pages/MovieDetails";
import MyList from "./pages/MyList";
import NotFound from "./pages/NotFound";
import { LibraryProvider } from "./context/LibraryContext";
import { DemoSessionProvider } from "./context/DemoSessionContext";

export default function App() {
  return (
    <LibraryProvider>
      <DemoSessionProvider>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route path="sign-in?" element={<Home />} />
            <Route path="browse" element={<Browse />} />
            {/* DEMO: One details route handles every movie slug. */}
            <Route path="movies/:slug" element={<MovieDetails />} />
            <Route path="my-list" element={<MyList />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </DemoSessionProvider>
    </LibraryProvider>
  );
}
