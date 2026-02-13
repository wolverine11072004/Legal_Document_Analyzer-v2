import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function randInt(min = 1, max = 9) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}



function AuthCard({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [loginId, setLoginId] = useState('');
  const [loginPwd, setLoginPwd] = useState('');
  const [name, setName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPwd, setSignupPwd] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [captcha, setCaptcha] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    regen();
  }, []);

  const regen = () => {
    setA(randInt(1, 9));
    setB(randInt(1, 9));
    setCaptcha('');
    setCaptchaError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const sum = (a + b).toString();
    if (captcha.trim() !== sum) {
      setCaptchaError('Wrong answer — try again');
      return;
    }
    setCaptchaError('');
    if (mode === 'login') {
      // simple mock auth — in real app call backend
      onAuth({ user: loginId || 'User' });
    } else {
      if (!name || !signupEmail || !signupPwd) {
        setCaptchaError('Please fill all fields');
        return;
      }
      if (signupPwd !== signupConfirm) {
        setCaptchaError('Passwords do not match');
        return;
      }
      onAuth({ user: name });
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="tabs">
          <button className={`tab ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); setFormError(''); }}>Login</button>
          <button className={`tab ${mode === 'signup' ? 'active' : ''}`} onClick={() => { setMode('signup'); setFormError(''); }}>Sign up</button>
        </div>

        <form className="auth-card" onSubmit={handleSubmit}>
        <div className="glass-title">Legal Document Analyser Access</div>

        {mode === 'login' ? (
          <>
            <label className="field">
              <span>Username or Email</span>
              <input value={loginId} onChange={(e) => setLoginId(e.target.value)} placeholder="you@domain.com" />
            </label>

            <label className="field">
              <span>Password</span>
              <input type="password" value={loginPwd} onChange={(e) => setLoginPwd(e.target.value)} placeholder="••••••••" />
            </label>
          </>
        ) : (
          <>
            <label className="field">
              <span>Full name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
            </label>
            <label className="field">
              <span>Email</span>
              <input value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} placeholder="you@domain.com" />
            </label>
            <label className="field">
              <span>Password</span>
              <input type="password" value={signupPwd} onChange={(e) => setSignupPwd(e.target.value)} placeholder="Create a password" />
            </label>
            <label className="field">
              <span>Confirm</span>
              <input type="password" value={signupConfirm} onChange={(e) => setSignupConfirm(e.target.value)} placeholder="Confirm password" />
            </label>
          </>
        )}

        <label className={`field captcha ${captchaError ? 'wrong' : ''}`}>
          <span>Human verification: {a} + {b} = ?</span>
          <div className="captcha-row">
            <input value={captcha} onChange={(e) => setCaptcha(e.target.value)} placeholder="Answer" />
            <button type="button" className="regen" onClick={regen} title="Regenerate">↻</button>
          </div>
          {captchaError && <div className="captcha-error">{captchaError}</div>}
        </label>

        {formError && <div className="form-error">{formError}</div>}
        <div className="auth-actions">
          <button type="submit" className="neon-btn">{mode === 'login' ? 'Login' : 'Create account'}</button>
        </div>
        </form>
      </div>
    </div>
  );
}

function Landing({ onLogout, user, children }) {
  return (
    <div className="landing">
      <nav className="nav">
        <div className="brand">Legal Document Analyser</div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#docs">Docs</a>
          <a href="#support">Support</a>
          <button className="ghost" onClick={onLogout}>Logout</button>
        </div>
      </nav>

      <header className="hero">
        <h1 className="hero-title">Analyzing Legal Documents, Faster — with AI</h1>
        <p className="hero-sub">Upload contracts, briefs and more — get summaries, risk indicators and named entities in seconds.</p>
      </header>

      <section className="features">
        <div className="feature-card">Fast Summaries</div>
        <div className="feature-card">Entity Extraction</div>
        <div className="feature-card">Risk Scoring</div>
      </section>

      <main className="landing-main">
        {children}
      </main>

      <footer className="footer">
        <div>© {new Date().getFullYear()} Legal Document Analyser — Powered by Nexagen</div>
        <div className="social">⚡️</div>
      </footer>
    </div>
  );
}

function UploadPanel({ showIntro }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [analyzed, setAnalyzed] = useState(false);

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
    setError(null);
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!file) { setError('Please select a PDF file first'); return; }
    setLoading(true); setError(null); setResult(null);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await axios.post('http://localhost:8000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(response.data);
      setAnalyzed(true);
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.detail || 'Error uploading file. Make sure the backend is running.');
      console.error(err);
    } finally { setLoading(false); }
  };

  return (
    <div className="upload-panel">
      {showIntro && (
        <div className="upload-intro">
          <h3>Upload & Analyze</h3>
          <p>Drop or select a PDF to analyze its content with Legal Document Analyser.</p>
        </div>
      )}

      <form className="upload-form" onSubmit={handleUpload}>
        <label className="file-field">
          <input type="file" accept=".pdf" onChange={handleFileChange} disabled={loading} />
          <div className="file-label">{file ? file.name : 'Choose PDF file...'}</div>
        </label>

        <button className="neon-btn" type="submit" disabled={loading || !file}>{loading ? 'Analyzing...' : 'Upload & Analyze'}</button>
      </form>

      {error && <div className="error-message">{error}</div>}

      {analyzed && result && (
        <div className="result-section">
          <h4>Document: {result.filename}</h4>
          <div className="result-item">
            <strong>📋 Summary</strong>
            <p>{result.summary}</p>
          </div>
          <div className="result-item">
            <strong>⚠️ Risk Level</strong>
            <div className={`risk-badge risk-${result.risk_level.toLowerCase()}`}>{result.risk_level}</div>
          </div>
          {result.entities && Array.isArray(result.entities) && (
            <div className="result-item">
              <strong>👤 Named Entities Extracted</strong>
              <ul className="entities-list">
                {result.entities.map((entity, index) => (
                  <li key={index}>
                    <span className="entity-text">{entity.text}</span>
                    <span className="entity-label">{entity.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button className="ghost" onClick={() => { setResult(null); setAnalyzed(false); }}>Analyze Another</button>
        </div>
      )}
    </div>
  );
}

function App() {
  const [auth, setAuth] = useState(null);

  const handleAuth = (obj) => setAuth(obj);
  const handleLogout = () => setAuth(null);

  return (
    <div className="App">
      <div className="background">
        <div className="gradient" />
        <div className="particles" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => <span key={i} className={`p p${i+1}`} />)}
        </div>
      </div>

      {!auth ? (
        <div className="center-wrap">
          <AuthCard onAuth={handleAuth} />
        </div>
      ) : (
        <Landing onLogout={handleLogout} user={auth.user}>
          <UploadPanel showIntro={true} />
        </Landing>
      )}
    </div>
  );
}

export default App;
