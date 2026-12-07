const paths = {
  arrow: "M5 12h14m-6-6 6 6-6 6",
  left: "m15 6-6 6 6 6",
  right: "m9 6 6 6-6 6",
  close: "m6 6 12 12M18 6 6 18",
  info: "M12 11v6m0-10v.1",
  search: "m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
};
export default function Icon({ name, className = "" }) {
  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "info" && <circle cx="12" cy="12" r="9" />}
      <path d={paths[name] ?? paths.arrow} />
    </svg>
  );
}
