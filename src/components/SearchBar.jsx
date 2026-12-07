export default function SearchBar({ value, onChange }) {
  return (
    <div className="search-field">
      <label htmlFor="search-titles">Search titles</label>
      <input
        id="search-titles"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search titles, genres, or snacks…"
        autoComplete="off"
        aria-describedby="catalog-results-count"
      />
    </div>
  );
}
