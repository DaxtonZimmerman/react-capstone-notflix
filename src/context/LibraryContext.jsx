import { createContext, useEffect, useReducer, useState } from "react";
import useCatalog from "../hooks/useCatalog";
import libraryReducer from "./libraryReducer";
import {
  LIBRARY_STORAGE_KEY,
  readLibrary,
  STORAGE_UNAVAILABLE,
} from "./libraryStorage";

export const LibraryContext = createContext(null);

export function LibraryProvider({ children }) {
  const catalog = useCatalog();
  const { movies, isLoading, error } = catalog;
  const [restored] = useState(readLibrary);
  const [library, dispatch] = useReducer(libraryReducer, {
    savedIds: restored.savedIds,
  });
  const [storageWarning, setStorageWarning] = useState(restored.warning);

  const savedIds = library.savedIds.filter((slug) =>
    movies.some((movie) => movie.slug === slug),
  );

  useEffect(() => {
    if (isLoading || error) return;

    const availableIds = library.savedIds.filter((slug) =>
      movies.some((movie) => movie.slug === slug),
    );
    try {
      localStorage.setItem(
        LIBRARY_STORAGE_KEY,
        JSON.stringify({ savedIds: availableIds }),
      );
    } catch {
      setStorageWarning(STORAGE_UNAVAILABLE);
    }
  }, [library, movies, isLoading, error]);

  return (
    <LibraryContext.Provider
      value={{ ...catalog, savedIds, dispatch, storageWarning }}
    >
      {children}
    </LibraryContext.Provider>
  );
}
