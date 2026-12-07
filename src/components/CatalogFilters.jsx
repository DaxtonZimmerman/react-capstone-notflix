export default function CatalogFilters({
  genres,
  genre,
  type,
  onGenreChange,
  onTypeChange,
}) {
  return (
    <div className="catalog-filters">
      <div className="filter-field">
        <label htmlFor="genre-filter">Genre</label>
        <select
          id="genre-filter"
          value={genre}
          onChange={(event) => onGenreChange(event.target.value)}
        >
          <option value="all">All genres</option>
          {genres.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-field">
        <label htmlFor="type-filter">Type</label>
        <select
          id="type-filter"
          value={type}
          onChange={(event) => onTypeChange(event.target.value)}
        >
          <option value="all">Movies &amp; shows</option>
          <option value="movie">Movies</option>
          <option value="show">Shows</option>
        </select>
      </div>
    </div>
  );
}
