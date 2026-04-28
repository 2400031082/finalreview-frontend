import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isRegistering ? '/api/register' : '/api/login';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        // Save user session
        localStorage.setItem('user', JSON.stringify(data));

        if (data.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/user');
        }
      } else {
        const err = await res.json();
        alert(err.error || 'Authentication failed');
      }
    } catch (err) {
      console.error('Auth error', err);
      alert('Network error. Please ensure the backend is running.');
    }
  };

  return (
    <div className="container animate-fade-in flex justify-center items-center" style={{ minHeight: '100vh' }}>
      <div className="glass-panel" style={{ padding: '3rem', width: '100%', maxWidth: '400px' }}>
        <h2 className="text-gradient" style={{ textAlign: 'center', marginBottom: '2rem' }}>
          {isRegistering ? 'Create Account' : 'Welcome Back'}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Email</label>
            <input type="email" className="input-field" placeholder="Enter your email" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="input-group" style={{ marginBottom: '2rem' }}>
            <label className="input-label">Password</label>
            <input type="password" className="input-field" placeholder="Enter your password" required value={password} onChange={e => setPassword(e.target.value)} />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>
            {isRegistering ? 'Sign Up' : 'Sign In'}
          </button>

          <div style={{ textAlign: 'center', cursor: 'pointer', color: 'var(--color-primary)' }} onClick={() => setIsRegistering(!isRegistering)}>
            {isRegistering ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
