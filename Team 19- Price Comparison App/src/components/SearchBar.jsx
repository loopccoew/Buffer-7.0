import { useState, useEffect, useRef } from 'react';
import { Search, ChevronRight } from 'lucide-react';
import './SearchBar.css';
import { useAppContext } from '../context/AppContext';

// Simple mock for Trie/Search suggestions based on categories
const SUGGESTIONS = [
  { text: 'OnePlus Nord CE 3', category: 'electronics' },
  { text: 'boAt Airdopes 141', category: 'electronics' },
  { text: 'Flights to Delhi', category: 'travel' },
  { text: 'Flights to Bangalore', category: 'travel' },
  { text: 'Vada Pav', category: 'food' },
  { text: 'Chicken Biryani', category: 'food' },
  { text: 'Campus Shoes', category: 'accessories' },
  { text: 'Casio Watch', category: 'accessories' },
];

const SearchBar = ({ onSearch, placeholder }) => {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const wrapperRef = useRef(null);
  const { addSearchToHistory } = useAppContext();

  useEffect(() => {
    if (query.length > 1) {
      const lowerQ = query.toLowerCase();
      setSuggestions(SUGGESTIONS.filter(s => s.text.toLowerCase().includes(lowerQ)));
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [query]);

  // Handle outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const handleSubmit = (e, forcedCategory = null) => {
    e?.preventDefault();
    if (!query.trim()) return;
    
    // Auto category detection basic logic
    let category = forcedCategory || 'all';
    const lowerQ = query.toLowerCase();
    
    if (!forcedCategory) {
      if (lowerQ.includes('flight') || lowerQ.includes('hotel') || lowerQ.includes('to delhi')) category = 'travel';
      else if (lowerQ.includes('biryani') || lowerQ.includes('pizza') || lowerQ.includes('pav')) category = 'food';
      else if (lowerQ.includes('phone') || lowerQ.includes('laptop') || lowerQ.includes('oneplus')) category = 'electronics';
    }

    addSearchToHistory(query, category);
    setShowSuggestions(false);
    onSearch(query, category);
  };

  const handleSuggestionClick = (sug) => {
    setQuery(sug.text);
    handleSubmit(null, sug.category);
  };

  return (
    <div className="search-bar-wrapper" ref={wrapperRef}>
      <form onSubmit={handleSubmit} className="search-form glass-panel">
        <Search className="search-icon" size={24} />
        <input
          type="text"
          className="search-input"
          placeholder={placeholder || "Search..."}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length > 1 && setShowSuggestions(true)}
        />
        <button type="submit" className="btn-primary search-btn">Compare</button>
      </form>
      
      {showSuggestions && suggestions.length > 0 && (
        <div className="suggestions-dropdown glass-panel">
          {suggestions.map((sug, i) => (
            <div 
              key={i} 
              className="suggestion-item"
              onClick={() => handleSuggestionClick(sug)}
            >
              <Search size={16} className="sug-icon" />
              <div className="sug-content">
                <span className="sug-text">{sug.text}</span>
                <span className="badge badge-primary">{sug.category}</span>
              </div>
              <ChevronRight size={16} className="sug-arrow" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
