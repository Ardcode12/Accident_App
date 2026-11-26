import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Shield, Eye, EyeOff, AlertTriangle } from 'lucide-react'

export default function LoginPage() {
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const { login, isLoading, error } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const ok = await login(password)
    if (ok) navigate('/dashboard')
  }

  return (
    <div className="login-bg">
      {/* Ambient glow orbs */}
      <div className="login-orb login-orb-1" />
      <div className="login-orb login-orb-2" />

      <div className="login-card">
        {/* Gov badge */}
        <div className="login-gov-badge">
          <span>🇮🇳</span>
          <span>Government of India — Accident Response System</span>
        </div>

        {/* Icon */}
        <div className="login-icon-wrap">
          <Shield size={32} />
        </div>

        <h1 className="login-title">Admin Dashboard</h1>
        <p className="login-subtitle">
          Authorised government personnel only.<br />
          Enter your secure admin password to proceed.
        </p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="login-field">
            <label htmlFor="password" className="login-label">Admin Password</label>
            <div className="login-input-wrap">
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                className="input"
                placeholder="Enter admin password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoFocus
              />
              <button
                type="button"
                className="login-pw-toggle"
                onClick={() => setShowPw(s => !s)}
                tabIndex={-1}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="login-error">
              <AlertTriangle size={14} />
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary login-submit"
            disabled={isLoading || !password}
          >
            {isLoading ? (
              <>
                <span className="login-spinner" />
                Authenticating…
              </>
            ) : (
              <>
                <Shield size={16} />
                Access Dashboard
              </>
            )}
          </button>
        </form>

        <p className="login-footer">
          AccidentLink Admin Portal · Confidential
        </p>
      </div>

      <style>{`
        .login-bg {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg);
          position: relative;
          overflow: hidden;
          padding: 24px;
        }
        .login-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
        }
        .login-orb-1 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(96,165,250,0.08) 0%, transparent 70%);
          top: -100px; left: -100px;
        }
        .login-orb-2 {
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(248,113,113,0.06) 0%, transparent 70%);
          bottom: -60px; right: -60px;
        }
        .login-card {
          position: relative;
          background: var(--bg-card);
          border: 1px solid var(--border-card);
          border-radius: 24px;
          padding: 48px 44px;
          width: 100%;
          max-width: 440px;
          text-align: center;
          animation: slideUp 0.4s ease;
        }
        .login-gov-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-full);
          padding: 6px 14px;
          font-size: 11px;
          color: var(--text-secondary);
          font-weight: 500;
          margin-bottom: 28px;
          letter-spacing: 0.2px;
        }
        .login-icon-wrap {
          width: 64px; height: 64px;
          background: var(--primary);
          color: var(--bg);
          border-radius: 18px;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px;
          box-shadow: 0 0 32px var(--primary-glow);
        }
        .login-title {
          font-size: 26px; font-weight: 800;
          color: var(--text);
          letter-spacing: -0.5px;
          margin-bottom: 10px;
        }
        .login-subtitle {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.6;
          margin-bottom: 32px;
        }
        .login-form { text-align: left; display: flex; flex-direction: column; gap: 16px; }
        .login-field { display: flex; flex-direction: column; gap: 8px; }
        .login-label { font-size: 12px; font-weight: 600; color: var(--text-secondary); letter-spacing: 0.3px; }
        .login-input-wrap { position: relative; }
        .login-input-wrap .input { padding-right: 44px; }
        .login-pw-toggle {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: var(--text-muted);
          display: flex; align-items: center; padding: 4px;
          transition: color 0.2s;
        }
        .login-pw-toggle:hover { color: var(--text); }
        .login-error {
          display: flex; align-items: center; gap: 8px;
          background: var(--error-bg); border: 1px solid rgba(248,113,113,0.2);
          color: var(--error); font-size: 12px; font-weight: 500;
          padding: 10px 14px; border-radius: var(--radius-md);
        }
        .login-submit {
          width: 100%; justify-content: center; padding: 13px;
          font-size: 14px; font-weight: 600;
          margin-top: 4px;
          transition: all 0.2s ease;
        }
        .login-submit:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; }
        .login-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(0,0,0,0.2);
          border-top-color: var(--bg);
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .login-footer {
          margin-top: 28px; font-size: 11px; color: var(--text-disabled);
        }
      `}</style>
    </div>
  )
}
