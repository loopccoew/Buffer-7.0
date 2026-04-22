import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { searchFood } from '../utils/searchEngine';
import './FoodSearch.css';

const FoodSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    const items = searchFood(query);
    setResults(items);
  };

  return (
    <div className="food-page" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '1rem', textAlign: 'center' }}>Food Comparison</h2>
      <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Compare Swiggy and Zomato prices side-by-side.
      </p>

      <form onSubmit={handleSearch} className="search-form glass-panel" style={{ marginBottom: '3rem' }}>
        <Search className="search-icon" />
        <input 
          type="text" 
          className="search-input" 
          placeholder="Search for a dish or restaurant..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="btn-primary search-btn">Search</button>
      </form>

      <div className="food-results">
        {results.map(item => {
          const swiggy = item.listings.find(l => l.platform === 'Swiggy');
          const zomato = item.listings.find(l => l.platform === 'Zomato');

          // Best Pick logic
          const sFinal = swiggy ? swiggy.final_price : Infinity;
          const zFinal = zomato ? zomato.final_price : Infinity;
          const best = sFinal < zFinal ? 'Swiggy' : (zFinal < sFinal ? 'Zomato' : 'Tie');

          return (
            <div key={item.item_id} className="food-card glass-panel">
              <div className="food-header">
                <h3>{item.dish_name}</h3>
                <p>{item.restaurant_name} • {item.cuisine_type}</p>
                <div style={{ marginTop: '0.5rem' }}>
                  <span className={`badge ${item.is_veg ? 'badge-success' : 'badge-danger'}`}>
                    {item.is_veg ? 'Veg' : 'Non-Veg'}
                  </span>
                </div>
              </div>

              <div className="platform-comparison">
                {/* Swiggy Column */}
                {swiggy && (
                  <div className={`platform-col ${best === 'Swiggy' ? 'winner' : ''}`}>
                    <div className="plat-title" style={{ color: '#fc8019' }}>Swiggy</div>
                    {best === 'Swiggy' && <div className="winner-badge">Best Deal</div>}
                    <div className="price-detail">
                      <span>Item Price</span> <span>₹{swiggy.item_price}</span>
                    </div>
                    <div className="price-detail">
                      <span>Delivery Fee</span> <span>+₹{swiggy.delivery_fee}</span>
                    </div>
                    <div className="price-detail" style={{ color: 'var(--success)' }}>
                      <span>Discount ({swiggy.coupon_code})</span> <span>-₹{swiggy.coupon_discount_amount}</span>
                    </div>
                    <div className="final-total">
                      <span>Final Price</span> <span>₹{swiggy.final_price}</span>
                    </div>
                    <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      ⏱ {swiggy.delivery_time_mins} mins • ★ {swiggy.restaurant_rating_on_platform}
                    </div>
                  </div>
                )}

                {/* Zomato Column */}
                {zomato && (
                  <div className={`platform-col ${best === 'Zomato' ? 'winner' : ''}`}>
                    <div className="plat-title" style={{ color: '#e23744' }}>Zomato</div>
                    {best === 'Zomato' && <div className="winner-badge">Best Deal</div>}
                    <div className="price-detail">
                      <span>Item Price</span> <span>₹{zomato.item_price}</span>
                    </div>
                    <div className="price-detail">
                      <span>Delivery Fee</span> <span>+₹{zomato.delivery_fee}</span>
                    </div>
                    <div className="price-detail" style={{ color: 'var(--success)' }}>
                      <span>Discount ({zomato.coupon_code})</span> <span>-₹{zomato.coupon_discount_amount}</span>
                    </div>
                    <div className="final-total">
                      <span>Final Price</span> <span>₹{zomato.final_price}</span>
                    </div>
                    <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      ⏱ {zomato.delivery_time_mins} mins • ★ {zomato.restaurant_rating_on_platform}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FoodSearch;
