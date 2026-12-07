import { createContext, useEffect, useReducer, useState } from "react";
import useCatalog from "../hooks/useCatalog";
import libraryReducer from "./libraryReducer";
import {
  LIBRARY_STORAGE_KEY,
  readLibrary,
  STORAGE_UNAVAILABLE,
} from "./libraryStorage";

export const LibraryContext = createContext(null);

function availableLibrary(library, movies) {
  const availableIds = new Set(movies.map((movie) => movie.slug));
  return {
    savedIds: library.savedIds.filter((slug) => availableIds.has(slug)),
    reviewsById: Object.fromEntries(
      Object.entries(library.reviewsById).filter(([slug]) =>
        availableIds.has(slug),
      ),
    ),
  };
}

export function LibraryProvider({ children }) {
  const catalog = useCatalog();
  const { movies, isLoading, error } = catalog;
  const [restored] = useState(readLibrary);
  // DEMO: The reducer manages one shared library for saved IDs and reviews.
  const [library, dispatch] = useReducer(libraryReducer, {
    savedIds: restored.savedIds,
    reviewsById: restored.reviewsById,
  });
  const [storageWarning, setStorageWarning] = useState(restored.warning);

  const { savedIds, reviewsById } = availableLibrary(library, movies);

  // DEMO: Write the library to browser storage after the catalog loads successfully.
  useEffect(() => {
    if (isLoading || error) return;

    try {
      localStorage.setItem(
        LIBRARY_STORAGE_KEY,
        JSON.stringify(availableLibrary(library, movies)),
      );
    } catch {
      setStorageWarning(STORAGE_UNAVAILABLE);
    }
  }, [library, movies, isLoading, error]);

  return (
    // DEMO: Context gives the pages and header the same library data and dispatch.
    <LibraryContext.Provider
      value={{ ...catalog, savedIds, reviewsById, dispatch, storageWarning }}
    >
      {children}
    </LibraryContext.Provider>
  );
}
