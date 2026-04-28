import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="container animate-fade-in" style={{ paddingTop: '4rem', paddingBottom: '4rem', textAlign: 'center' }}>
      <div className="glass-panel" style={{ padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto' }}>
        <h1 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>
          SummitSpace Academic Platform
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--color-text-muted)', marginBottom: '2.5rem' }}>
          The premium platform for managing academic conferences, paper submissions, and peer reviews seamlessly.
        </p>
        
        <div className="flex justify-center gap-4">
          <button 
            className="btn btn-primary" 
            style={{ padding: '0.75rem 2rem', fontSize: '1.125rem' }}
            onClick={() => navigate('/login')}
          >
            Get Started
          </button>
          <button 
            className="btn btn-outline" 
            style={{ padding: '0.75rem 2rem', fontSize: '1.125rem' }}
            onClick={() => navigate('/conferences')}
          >
            View Conferences
          </button>
        </div>
      </div>

      <div className="flex gap-8 mt-8 justify-center flex-wrap">
        <div className="card" style={{ width: '300px' }}>
          <h2>Submit Papers</h2>
          <p className="color-text-muted">Effortlessly submit your research papers and track review statuses in real-time.</p>
        </div>
        <div className="card" style={{ width: '300px' }}>
          <h2>Peer Reviews</h2>
          <p className="color-text-muted">A streamlined review process for organizers and peers with collaborative tools.</p>
        </div>
        <div className="card" style={{ width: '300px' }}>
          <h2>Dynamic Schedules</h2>
          <p className="color-text-muted">Access live, dynamic conference schedules and register for your favorite sessions.</p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
