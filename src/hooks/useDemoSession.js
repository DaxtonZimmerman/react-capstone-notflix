import { useContext } from "react";
import { DemoSessionContext } from "../context/DemoSessionContext";
export default function useDemoSession() {
  const session = useContext(DemoSessionContext);
  if (!session) throw new Error("useDemoSession needs DemoSessionProvider");
  return session;
}
