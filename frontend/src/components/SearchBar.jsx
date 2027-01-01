
import { Search, X } from "lucide-react";

function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  onSearch,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();

    if (onSearch) {
      onSearch(value);
    }
  };

  const handleClear = () => {
    onChange?.("");
    
    if (onSearch) {
      onSearch("");
    }
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <Search size={19} className="search-icon" />

      <input
        type="text"
        value={value ?? ""}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        aria-label="Search records"
      />

      {value && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={handleClear}
          aria-label="Clear search"
        >
          <X size={17} />
        </button>
      )}

      <button type="submit" className="search-submit-btn">
        Search
      </button>
    </form>
  );
}

export default SearchBar;
