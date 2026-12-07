import { useContext } from "react";
import { LibraryContext } from "../context/LibraryContext";

export default function useLibrary() {
  const library = useContext(LibraryContext);
  if (!library)
    throw new Error("useLibrary must be used inside LibraryProvider");
  return library;
}
