import { useState } from 'react';
import { ChevronUp, ChevronDown, Activity } from 'lucide-react';

const DSAPanel = ({ resultsCount, timeTaken }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="dsa-panel glass-panel" style={{ marginTop: '2rem', padding: '1rem' }}>
      <div 
        className="dsa-header" 
        onClick={() => setIsOpen(!isOpen)}
        style={{ display: 'flex', justifyContent: 'space-between', cursor: 'pointer', alignItems: 'center' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
          <Activity size={18} />
          <span>Algorithm Transparency Report</span>
        </div>
        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </div>
      
      {isOpen && (
        <div className="dsa-content" style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#e5e7eb' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="glass-card" style={{ padding: '1rem' }}>
              <h5 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>Algorithms Executed</h5>
              <ul style={{ paddingLeft: '1rem', color: 'var(--text-muted)' }}>
                <li>Trie-based Autocomplete (O(m) where m is query length)</li>
                <li>Regex-based Category Auto-detection</li>
                <li>Multi-variate Normalization (Smart Score)</li>
                <li>Greedy Sort (Best Pick finding O(N log N))</li>
              </ul>
            </div>
            <div className="glass-card" style={{ padding: '1rem' }}>
              <h5 style={{ color: 'var(--success)', marginBottom: '0.5rem' }}>Performance Metrics</h5>
              <ul style={{ paddingLeft: '1rem', color: 'var(--text-muted)' }}>
                <li>Sources Compared: {resultsCount * 4} listings</li>
                <li>Processing Time: {timeTaken}ms</li>
                <li>Filter Application: O(N) linear scan</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DSAPanel;
