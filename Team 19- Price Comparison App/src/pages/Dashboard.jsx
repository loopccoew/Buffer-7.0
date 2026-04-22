import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Bookmark, Bell, Shield, Clock } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const { savedComparisons, priceAlerts, regretShield, searchHistory } = useAppContext();

  return (
    <div className="dashboard-page" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem' }}>Your Dashboard</h2>
      
      <div className="dashboard-grid">
        {/* Saved Comparisons */}
        <section className="dash-section glass-panel">
          <div className="section-header">
            <Bookmark className="section-icon" />
            <h3>Saved Comparisons</h3>
          </div>
          <div className="section-content">
            {savedComparisons.length === 0 ? <p className="empty-state">No saved comparisons yet.</p> : (
              <ul className="dash-list">
                {savedComparisons.map(item => (
                  <li key={item.id} className="dash-list-item">
                    <div>
                      <div className="item-title">{item.query}</div>
                      <div className="item-meta">{new Date(item.date).toLocaleDateString()} • {item.category}</div>
                    </div>
                    <button className="btn-outline">Re-run</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Price Alerts */}
        <section className="dash-section glass-panel">
          <div className="section-header">
            <Bell className="section-icon" />
            <h3>Price Alerts</h3>
          </div>
          <div className="section-content">
            {priceAlerts.length === 0 ? <p className="empty-state">No active price alerts.</p> : (
              <ul className="dash-list">
                {priceAlerts.map(alert => (
                  <li key={alert.id} className="dash-list-item">
                    <div>
                      <div className="item-title">{alert.product_name}</div>
                      <div className="item-meta">Target: ₹{alert.target_price} (Current: ₹{alert.current_price})</div>
                    </div>
                    <button className="btn-outline" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>Cancel</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Regret Shield */}
        <section className="dash-section glass-panel">
          <div className="section-header">
            <Shield className="section-icon" />
            <h3>Regret Shield Tracker</h3>
          </div>
          <div className="section-content">
            {regretShield.length === 0 ? <p className="empty-state">No tracked purchases.</p> : (
              <ul className="dash-list">
                {regretShield.map(item => (
                  <li key={item.id} className="dash-list-item">
                    <div>
                      <div className="item-title">{item.product_name}</div>
                      <div className="item-meta">Bought at ₹{item.purchase_price} on {item.platform}</div>
                    </div>
                    <div className="status-badge badge-success">Good Deal</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* History */}
        <section className="dash-section glass-panel">
          <div className="section-header">
            <Clock className="section-icon" />
            <h3>Search History</h3>
          </div>
          <div className="section-content">
            {searchHistory.length === 0 ? <p className="empty-state">No recent searches.</p> : (
              <ul className="dash-list">
                {searchHistory.map((item, idx) => (
                  <li key={idx} className="dash-list-item">
                    <div>
                      <div className="item-title">{item.query}</div>
                      <div className="item-meta">{new Date(item.timestamp).toLocaleString()}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
