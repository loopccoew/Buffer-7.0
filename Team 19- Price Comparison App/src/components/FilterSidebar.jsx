import React from 'react';
import './FilterSidebar.css';

const FilterSidebar = ({ filters, setFilters, weights, setWeights }) => {
  const handleWeightChange = (key, value) => {
    setWeights(prev => ({ ...prev, [key]: Number(value) }));
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: Number(value) }));
  };

  const resetDefaults = () => {
    setWeights({ price: 50, rating: 30, speed: 20 });
    setFilters({ maxPrice: 100000, minRating: 0, maxDays: 30 });
  };

  return (
    <aside className="filter-sidebar glass-panel">
      <div className="sidebar-header">
        <h3>Filters & Weights</h3>
        <button className="btn-reset" onClick={resetDefaults}>Reset</button>
      </div>

      <div className="filter-section">
        <h4>Weights (Smart Score)</h4>
        <p className="filter-desc">Adjust what matters most to you.</p>
        
        <div className="slider-group">
          <label>Price ({weights.price}%)</label>
          <input 
            type="range" min="0" max="100" 
            value={weights.price} 
            onChange={(e) => handleWeightChange('price', e.target.value)} 
          />
        </div>
        
        <div className="slider-group">
          <label>Rating ({weights.rating}%)</label>
          <input 
            type="range" min="0" max="100" 
            value={weights.rating} 
            onChange={(e) => handleWeightChange('rating', e.target.value)} 
          />
        </div>
        
        <div className="slider-group">
          <label>Speed ({weights.speed}%)</label>
          <input 
            type="range" min="0" max="100" 
            value={weights.speed} 
            onChange={(e) => handleWeightChange('speed', e.target.value)} 
          />
        </div>
      </div>

      <div className="filter-section">
        <h4>Filters</h4>
        
        <div className="slider-group">
          <label>Max Price: ₹{filters.maxPrice}</label>
          <input 
            type="range" min="0" max="200000" step="1000"
            value={filters.maxPrice} 
            onChange={(e) => handleFilterChange('maxPrice', e.target.value)} 
          />
        </div>
        
        <div className="slider-group">
          <label>Min Rating: {filters.minRating}★</label>
          <input 
            type="range" min="0" max="5" step="0.5"
            value={filters.minRating} 
            onChange={(e) => handleFilterChange('minRating', e.target.value)} 
          />
        </div>

        <div className="slider-group">
          <label>Max Delivery: {filters.maxDays} Days</label>
          <input 
            type="range" min="1" max="30" step="1"
            value={filters.maxDays} 
            onChange={(e) => handleFilterChange('maxDays', e.target.value)} 
          />
        </div>
      </div>
    </aside>
  );
};

export default FilterSidebar;
