
import { useState } from 'react';
import Dashboard from './Dashboard';
import './App.css';

const API_URL = 'https://assest-tracker-backend.onrender.com/api/auth';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem('token')
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isRegister ? '/register' : '/login';

      const body = isRegister
        ? { name, email, password }
        : { email, password };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      if (isRegister) {
        alert('Registration successful! Please log in.');

        setIsRegister(false);
        setName('');
        setPassword('');
        return;
      }

      if (!data.token || !data.user) {
        throw new Error('Invalid login response from server');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      setIsLoggedIn(true);

    } catch (error) {
      console.error('Authentication error:', error);
      alert(error.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
  };

  if (isLoggedIn) {
    return <Dashboard onLogout={handleLogout} />;
  }

  return (
    <div className="login-page">
      <div className="login-container">

        <div className="login-brand">
          <div className="brand-icon">A</div>
          <h2>AssetTrack</h2>
        </div>

        <div className="login-heading">
          <h1>
            {isRegister ? 'Create Account' : 'Welcome back'}
          </h1>

          <p>
            {isRegister
              ? 'Register for the Asset Tracking System'
              : 'Sign in to your Asset Tracking System'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          {isRegister && (
            <div className="form-group">
              <label>Full Name</label>

              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isRegister
                ? 'Register'
                : 'Sign In'}
          </button>

        </form>

        <p style={{ textAlign: 'center', marginTop: '20px' }}>
          {isRegister
            ? 'Already have an account? '
            : "Don't have an account? "}

          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            style={{
              border: 'none',
              background: 'none',
              color: '#2563eb',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </p>

        <div className="login-footer">
          <p>Internal Asset Tracking System</p>
          <span>Secure Access Portal</span>
        </div>

      </div>
    </div>
  );
}

export default App;
