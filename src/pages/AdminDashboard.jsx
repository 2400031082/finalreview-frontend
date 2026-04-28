import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('papers');
  const [papers, setPapers] = useState([]);
  const [conferences, setConferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [editingPaper, setEditingPaper] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', abstract: '', status: '' });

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
      const [papersRes, confRes] = await Promise.all([
        fetch('/api/papers'),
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

  const updatePaperStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/papers/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setPapers(papers.map(p => p.id === id ? { ...p, status: newStatus } : p));
      }
    } catch (error) {
      console.error('Failed to update paper status', error);
    }
  };

  const handleReview = async (paper) => {
    setEditingPaper(paper.id);
    setEditForm({ title: paper.title, abstract: paper.abstract || '', status: paper.status });
    
    if (paper.status === 'Under Review') {
      try {
        await fetch(`/api/papers/${paper.id}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'Viewed' })
        });
        setEditForm(prev => ({ ...prev, status: 'Viewed' }));
        setPapers(papers.map(p => p.id === paper.id ? { ...p, status: 'Viewed' } : p));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/papers/${editingPaper}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });
      if (res.ok) {
        setPapers(papers.map(p => p.id === editingPaper ? { ...p, ...editForm } : p));
        setEditingPaper(null);
      }
    } catch (err) {
      console.error('Failed to update paper', err);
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
          <h1 className="text-gradient">Admin Dashboard</h1>
          <p className="color-text-muted">Manage conferences, paper submissions, and schedules.</p>
          {user && <p style={{ fontWeight: 'bold', marginTop: '0.5rem', color: 'var(--color-primary)' }}>Welcome, {user.email}</p>}
        </div>
        <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
      </header>

      <div className="flex gap-4 mb-8">
        <button 
          className={`btn ${activeTab === 'papers' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('papers')}
        >
          Paper Submissions
        </button>
        <button 
          className={`btn ${activeTab === 'conferences' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('conferences')}
        >
          Conference Schedules
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        {loading ? (
          <p>Loading...</p>
        ) : activeTab === 'papers' ? (
          <div>
            <h2>Recent Submissions</h2>
            <div className="flex flex-col gap-4 mt-4">
              {papers.length === 0 ? <p className="color-text-muted">No papers submitted yet.</p> : null}
              {papers.map(paper => (
                <div key={paper.id} className="card">
                  {editingPaper === paper.id ? (
                    <form onSubmit={submitEdit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div className="input-group">
                        <label className="input-label">Title</label>
                        <input type="text" className="input-field" value={editForm.title} onChange={e => setEditForm({...editForm, title: e.target.value})} required />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Abstract / Data</label>
                        <textarea className="input-field" rows="4" value={editForm.abstract} onChange={e => setEditForm({...editForm, abstract: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)', color: 'var(--color-text)' }} />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Status</label>
                        <select className="input-field" value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value})}>
                          <option value="Under Review">Under Review</option>
                          <option value="Viewed">Viewed</option>
                          <option value="Accepted">Accepted</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <button type="submit" className="btn btn-primary">Save Changes</button>
                        <button type="button" className="btn btn-outline" onClick={() => setEditingPaper(null)}>Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex justify-between items-center">
                      <div style={{ flex: 1, paddingRight: '1rem' }}>
                        <h3 style={{ margin: 0, marginBottom: '0.25rem' }}>{paper.title}</h3>
                        {paper.abstract && <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--color-text)' }}>{paper.abstract}</p>}
                        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', margin: 0 }}>Status: <span style={{ fontWeight: 'bold' }}>{paper.status}</span></p>
                      </div>
                      <div className="flex gap-2">
                        <button className="btn btn-primary" onClick={() => handleReview(paper)}>Review & Edit</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2>Upcoming Conferences</h2>
              <button className="btn btn-primary">+ New Conference</button>
            </div>
            <div className="flex flex-col gap-4 mt-4">
              {conferences.length === 0 ? <p className="color-text-muted">No conferences scheduled.</p> : null}
              {conferences.map(conf => (
                <div key={conf.id} className="card">
                  <h3 style={{ margin: 0, marginBottom: '0.5rem' }}>{conf.title}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Dates: {conf.startDate} - {conf.endDate}</p>
                  <p className="color-text-muted" style={{ marginBottom: '1rem' }}>{conf.description}</p>
                  <button className="btn btn-outline">Edit Schedule</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
