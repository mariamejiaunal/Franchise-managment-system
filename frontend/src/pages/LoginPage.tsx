import { useState } from 'react';
import {
  Coffee,
  MapPin,
  Package,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react';
import { authApi, type AuthResponse } from '../services/api';
import './RegisterPage.css';

interface LoginPageProps {
  onAuthSuccess?: (session: AuthResponse) => void;
  onSwitchToRegister?: () => void;
}

export function LoginPage({ onAuthSuccess, onSwitchToRegister }: LoginPageProps) {
  // form values
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // runs when the user clicks Sign In
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const session = await authApi.login({
        email: email.trim(),
        password,
      });

      if (onAuthSuccess) {
        onAuthSuccess(session);
      } else {
        window.location.reload();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to sign in. Check your credentials.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-container">
        {/* left side: brand and info */}
        <section className="auth-brand">
          <div className="brand-header">
            <div className="brand-logo dark">S</div>
            <div>
              <h2 className="brand-name">Franchisees App System //</h2>
              <p className="brand-sub">Operations &amp; Stock Hub</p>
            </div>
          </div>

          <span className="version-badge">
            Platform Version 1.2 • .NET 8 + React
          </span>

          <h1 className="hero-title">
            Manage your multi-location enterprise in one unified workspace.
          </h1>

          {/* main product highlights */}
          <div className="feature-list">
            <div className="feature-card">
              <div className="feature-icon slate">
                <Coffee size={18} />
              </div>
              <div>
                <h3>Franchise Matrix</h3>
                <p>Create and coordinate brands with dedicated operational hierarchies.</p>
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-icon indigo">
                <MapPin size={18} />
              </div>
              <div>
                <h3>Branch Networks</h3>
                <p>Track active branches, locations, and personnel assignments.</p>
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-icon teal">
                <Package size={18} />
              </div>
              <div>
                <h3>Real-Time Stock Deck</h3>
                <p>Monitor inventory levels, low-stock warnings, and quick adjustments.</p>
              </div>
            </div>
          </div>

          <p className="brand-footer">
            Trusted operational core powered by C# .NET Core &amp; EF Server
          </p>
        </section>

        {/* right side: login form */}
        <section className="auth-card">
          <div className="card-header">
            <div className="brand-logo light">S</div>
            <div>
              <h2>Welcome Back</h2>
              <p>Sign in to access your franchise management deck</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && (
              <p className="error-text" role="alert">
                {error}
              </p>
            )}

            <label>
              Business Email
              <input
                type="email"
                placeholder="e.g. elena@solvo-franchises.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </label>

            <label>
              Password
              <div className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                {/* show or hide password */}
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'} <ArrowRight size={16} />
            </button>

            {/* link to register page */}
            <p className="signin-link">
              Don&apos;t have an account?{' '}
              <a
                href="/register"
                onClick={(e) => {
                  if (onSwitchToRegister) {
                    e.preventDefault();
                    onSwitchToRegister();
                  }
                }}
              >
                Create Account
              </a>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}