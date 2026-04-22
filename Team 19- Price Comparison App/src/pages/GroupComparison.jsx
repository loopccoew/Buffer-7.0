import React, { useState } from 'react';
import { Users, Link as LinkIcon, CheckCircle } from 'lucide-react';
import './GroupComparison.css';

const GroupComparison = () => {
  const [sessionCreated, setSessionCreated] = useState(false);
  const [link, setLink] = useState('');
  const [votes, setVotes] = useState({ price: 0, speed: 0, quality: 0 });
  const [hasVoted, setHasVoted] = useState(false);

  const createSession = () => {
    setLink(`https://compareall.app/group/${Math.random().toString(36).substring(7)}`);
    setSessionCreated(true);
  };

  const handleVote = (type) => {
    setVotes(prev => ({ ...prev, [type]: prev[type] + 1 }));
    setHasVoted(true);
  };

  return (
    <div className="group-page" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
      <Users size={64} style={{ color: 'var(--primary-color)', margin: '0 auto 1rem' }} />
      <h2 style={{ marginBottom: '1rem' }}>Group Comparison</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Invite friends to vote on what matters most (Price, Speed, or Quality) to get the best group pick.
      </p>

      {!sessionCreated ? (
        <button className="btn-primary" style={{ padding: '1rem 3rem', fontSize: '1.2rem' }} onClick={createSession}>
          Create Group Session
        </button>
      ) : (
        <div className="session-active glass-panel" style={{ padding: '2rem', textAlign: 'left' }}>
          <div className="share-link" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
            <LinkIcon size={20} color="var(--text-muted)" />
            <span style={{ flex: 1, fontFamily: 'monospace' }}>{link}</span>
            <button className="btn-outline">Copy Link</button>
          </div>

          <div className="voting-section">
            <h3 style={{ marginBottom: '1rem' }}>Cast Your Vote</h3>
            {!hasVoted ? (
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn-outline" style={{ flex: 1, padding: '1rem' }} onClick={() => handleVote('price')}>Price is Priority</button>
                <button className="btn-outline" style={{ flex: 1, padding: '1rem' }} onClick={() => handleVote('speed')}>Speed is Priority</button>
                <button className="btn-outline" style={{ flex: 1, padding: '1rem' }} onClick={() => handleVote('quality')}>Quality is Priority</button>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--success)', padding: '2rem 0' }}>
                <CheckCircle size={48} style={{ margin: '0 auto 1rem' }} />
                <h4>Vote Cast Successfully!</h4>
                <p>Waiting for others...</p>
              </div>
            )}
          </div>

          <div className="results-section" style={{ marginTop: '3rem', borderTop: '1px solid var(--border-glass)', paddingTop: '2rem' }}>
            <h3>Current Group Weights</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
              <div><strong>Price:</strong> {votes.price} votes</div>
              <div><strong>Speed:</strong> {votes.speed} votes</div>
              <div><strong>Quality:</strong> {votes.quality} votes</div>
            </div>
            <p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              The algorithm will dynamically adjust the Best Pick based on these aggregated weights.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupComparison;
