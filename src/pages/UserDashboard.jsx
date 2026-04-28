import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('my-papers');
  const [papers, setPapers] = useState([]);
  const [conferences, setConferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAbstract, setNewAbstract] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
    } else {
      setUser(JSON.parse(storedUser));
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      const userId = storedUser?.id;
      const url = userId ? `/api/papers?authorId=${userId}` : '/api/papers';
      
      const [papersRes, confRes] = await Promise.all([
        fetch(url),
        fetch('/api/conferences')
      ]);
      const papersData = await papersRes.json();
      const confData = await confRes.json();
      
      if (papersData.data) setPapers(papersData.data);
      if (confData.data) setConferences(confData.data);
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setLoading(false);
    }
  };

  const submitNewPaper = async (e) => {
    e.preventDefault();
    if (!newTitle) return;

    try {
      const res = await fetch('/api/papers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle, abstract: newAbstract, authorId: user?.id, status: 'Under Review' })
      });
      if (res.ok) {
        setShowForm(false);
        setNewTitle('');
        setNewAbstract('');
        fetchData(); // refresh
      }
    } catch (error) {
      console.error('Error submitting paper', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="container animate-fade-in" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-gradient">Participant Dashboard</h1>
          <p className="color-text-muted">Manage your papers, registrations, and schedules.</p>
          {user && <p style={{ fontWeight: 'bold', marginTop: '0.5rem', color: 'var(--color-primary)' }}>Welcome, {user.email}</p>}
        </div>
        <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
      </header>

      <div className="flex gap-4 mb-8">
        <button 
          className={`btn ${activeTab === 'my-papers' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('my-papers')}
        >
          My Submissions
        </button>
        <button 
          className={`btn ${activeTab === 'registrations' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('registrations')}
        >
          Available Conferences
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        {loading ? (
          <p>Loading...</p>
        ) : activeTab === 'my-papers' ? (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2>My Paper Submissions</h2>
              <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                {showForm ? 'Cancel' : '+ Submit New Paper'}
              </button>
            </div>
            
            {showForm && (
              <form onSubmit={submitNewPaper} className="card mb-4" style={{ backgroundColor: 'var(--color-bg)' }}>
                <div className="input-group">
                  <label className="input-label">Paper Title</label>
                  <input type="text" className="input-field" value={newTitle} onChange={e => setNewTitle(e.target.value)} required />
                </div>
                <div className="input-group" style={{ marginBottom: '1rem' }}>
                  <label className="input-label">Abstract / Data</label>
                  <textarea className="input-field" value={newAbstract} onChange={e => setNewAbstract(e.target.value)} rows="4" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)', color: 'var(--color-text)' }} required></textarea>
                </div>
                <button type="submit" className="btn btn-primary">Submit</button>
              </form>
            )}

            <div className="flex flex-col gap-4 mt-4">
              {papers.length === 0 ? <p className="color-text-muted">You haven't submitted any papers yet.</p> : null}
              {papers.map(paper => (
                <div key={paper.id} className="card flex justify-between items-center">
                  <div style={{ flex: 1, paddingRight: '1rem' }}>
                    <h3 style={{ margin: 0, marginBottom: '0.25rem' }}>{paper.title}</h3>
                    {paper.abstract && <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--color-text)' }}>{paper.abstract}</p>}
                    <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', margin: 0 }}>
                      Status: <span style={{ fontWeight: 'bold', color: paper.status === 'Accepted' ? 'var(--color-success)' : paper.status === 'Rejected' ? 'var(--color-danger)' : paper.status === 'Viewed' ? '#3b82f6' : 'inherit' }}>{paper.status}</span>
                    </p>
                  </div>
                  <div>
                    <button className="btn btn-outline">View Details</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <h2>Available Conferences</h2>
            <div className="flex flex-col gap-4 mt-4">
              {conferences.length === 0 ? <p className="color-text-muted">No conferences available.</p> : null}
              {conferences.map(conf => (
                <div key={conf.id} className="card">
                  <h3 style={{ margin: 0, marginBottom: '0.5rem' }}>{conf.title}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Dates: {conf.startDate} - {conf.endDate}</p>
                  <p className="color-text-muted" style={{ marginBottom: '1rem' }}>{conf.description}</p>
                  <button className="btn btn-primary">Register</button>
                  <button className="btn btn-outline" style={{ marginLeft: '1rem' }}>View Schedule</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
