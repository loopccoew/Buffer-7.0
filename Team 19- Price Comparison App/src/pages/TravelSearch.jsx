import React, { useState } from 'react';
import { Plane, Building } from 'lucide-react';
import { searchFlights, searchHotels } from '../utils/searchEngine';
import './TravelSearch.css';

const TravelSearch = () => {
  const [activeTab, setActiveTab] = useState('flights'); // 'flights' or 'hotels'
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (activeTab === 'flights') {
      setResults(searchFlights(query));
    } else {
      setResults(searchHotels(query));
    }
  };

  return (
    <div className="travel-page" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div className="travel-tabs">
        <button 
          className={`tab-btn ${activeTab === 'flights' ? 'active' : ''}`}
          onClick={() => { setActiveTab('flights'); setResults([]); setQuery(''); }}
        >
          <Plane size={20} /> Flights
        </button>
        <button 
          className={`tab-btn ${activeTab === 'hotels' ? 'active' : ''}`}
          onClick={() => { setActiveTab('hotels'); setResults([]); setQuery(''); }}
        >
          <Building size={20} /> Hotels
        </button>
      </div>

      <form onSubmit={handleSearch} className="search-form glass-panel" style={{ margin: '2rem 0' }}>
        <input 
          type="text" 
          className="search-input" 
          placeholder={activeTab === 'flights' ? "Search by city (e.g. Pune, Delhi)" : "Search by city or hotel name"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="btn-primary search-btn">Search</button>
      </form>

      <div className="travel-results">
        {results.length > 0 ? results.map(item => (
          <div key={item.route_id || item.hotel_id} className="travel-card glass-card">
            {activeTab === 'flights' ? (
              <div className="flight-info">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3>{item.from_city} → {item.to_city}</h3>
                  <span className="badge badge-primary">{item.distance_km} km</span>
                </div>
                
                <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                      <th style={{ padding: '0.5rem' }}>Airline</th>
                      <th>Platform</th>
                      <th>Price</th>
                      <th>Time</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.flights.map((f, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '0.5rem' }}>{f.airline} <br/><small>{f.flight_number}</small></td>
                        <td>{f.platform}</td>
                        <td style={{ color: 'var(--success)', fontWeight: 'bold' }}>₹{f.price}</td>
                        <td>{f.departure_time} - {f.arrival_time} <br/><small>{f.duration_minutes}m</small></td>
                        <td><button className="btn-outline">Book</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="hotel-info">
                <h3>{item.hotel_name}</h3>
                <p style={{ color: 'var(--text-muted)' }}>{item.city} • {item.star_rating}★</p>
                <div style={{ marginTop: '1rem' }}>
                  {item.listings.map((l, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', borderBottom: '1px solid var(--border-glass)' }}>
                      <span>{l.platform}</span>
                      <span style={{ color: 'var(--success)' }}>₹{l.price_per_night} / night</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )) : (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '4rem' }}>
            Enter a destination to start comparing {activeTab}.
          </div>
        )}
      </div>
    </div>
  );
};

export default TravelSearch;
