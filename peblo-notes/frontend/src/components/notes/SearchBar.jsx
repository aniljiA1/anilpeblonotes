import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import useNotesStore from '../../store/notesStore';
import './SearchBar.css';

export default function SearchBar() {
  const { filters, setFilters } = useNotesStore();
  const [localSearch, setLocalSearch] = useState(filters.search || '');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters({ search: localSearch });
    }, 400);
    return () => clearTimeout(timer);
  }, [localSearch]);

  return (
    <div className="searchbar">
      <div className="searchbar__input-wrap">
        <Search size={14} className="searchbar__icon" />
        <input
          type="text"
          className="searchbar__input"
          placeholder="Search notes…"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
        />
        {localSearch && (
          <button
            className="searchbar__clear"
            onClick={() => {
              setLocalSearch('');
              setFilters({ search: '' });
            }}
          >
            <X size={13} />
          </button>
        )}
      </div>

      <div className="searchbar__sort">
        <select
          className="searchbar__select"
          value={filters.sort}
          onChange={(e) => setFilters({ sort: e.target.value })}
        >
          <option value="-updatedAt">Recent</option>
          <option value="-createdAt">Newest</option>
          <option value="title">A–Z</option>
          <option value="-title">Z–A</option>
        </select>
      </div>
    </div>
  );
}
