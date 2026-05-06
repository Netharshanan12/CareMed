import React, { useState } from 'react';
import { Stethoscope, LogIn } from 'lucide-react';

const API_URL = 'http://localhost:8000';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('patient');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const endpoint = isRegistering ? '/auth/signup' : '/auth/login';
    const payload = isRegistering 
      ? { email, password, full_name: fullName, role }
      : { email, password };

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Authentication failed');
      }

      // Store user in localStorage
      localStorage.setItem('user', JSON.stringify(data));
      window.location.reload();
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card glass-card">
        <div className="login-header">
          <Stethoscope size={48} color="var(--primary)" />
          <h2>{isRegistering ? 'Create Account' : 'Welcome Back'}</h2>
          <p>{isRegistering ? 'Join our medical network' : 'Securely access your medical records'}</p>
        </div>

        <form onSubmit={handleAuth}>
          {isRegistering && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  value={fullName} 
                  onChange={(e) => setFullName(e.target.value)} 
                  required 
                  placeholder="Dr. John Doe / Jane Doe"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              placeholder="name@example.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              placeholder="••••••••"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button className="btn btn-primary w-full" type="submit" disabled={loading}>
            {loading ? 'Processing...' : (isRegistering ? 'Sign Up' : 'Sign In')}
            {!loading && <LogIn size={18} />}
          </button>
        </form>

        <div className="login-footer">
          <button className="btn-link" onClick={() => setIsRegistering(!isRegistering)}>
            {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>

      <style jsx>{`
        .login-page {
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
        }
        .login-card {
          width: 100%;
          max-width: 440px;
          padding: 2.5rem;
        }
        .login-header {
          text-align: center;
          margin-bottom: 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
        }
        .login-header h2 {
          margin-top: 1rem;
          font-size: 1.75rem;
        }
        .login-header p {
          color: var(--secondary);
          font-size: 0.9rem;
        }
        .w-full { width: 100%; }
        .error-message {
          background: #fee2e2;
          color: #b91c1c;
          padding: 0.75rem;
          border-radius: var(--radius-md);
          font-size: 0.85rem;
          margin-bottom: 1.25rem;
        }
        .login-footer {
          margin-top: 1.5rem;
          text-align: center;
        }
        .btn-link {
          background: none;
          border: none;
          color: var(--primary);
          font-weight: 500;
          font-size: 0.9rem;
        }
        .btn-link:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
};

export default Login;
