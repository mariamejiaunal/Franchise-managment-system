import { useState } from 'react';
import {
  Coffee,
  MapPin,
  Package,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react';
import { authApi, type AuthResponse, type UserRole } from '../services/api';
import './RegisterPage.css';

interface RegisterPageProps {
  onAuthSuccess?: (session: AuthResponse) => void;
  onSwitchToLogin?: () => void;
}

export function RegisterPage({ onAuthSuccess, onSwitchToLogin }: RegisterPageProps) {
  // form values
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>('Admin');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!acceptedTerms) return;

    setError(null);
    setLoading(true);

    try {
      const session = await authApi.register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
      });

      if (onAuthSuccess) {
        onAuthSuccess(session);
      } else {
        window.location.reload();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to register account.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-container">
        {/* left side: logo and info */}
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

        {/* right side: register form */}
        <section className="auth-card">
          <div className="card-header">
            <div className="brand-logo light">S</div>
            <div>
              <h2>Get Started</h2>
              <p>Set up your account to access the franchise management deck</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && (
              <p className="error-text" role="alert">
                {error}
              </p>
            )}

            <label>
              Full Name
              <input
                type="text"
                placeholder="e.g. Elena Rostova"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
              />
            </label>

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
                  autoComplete="new-password"
                  required
                />
                {/* button to show or hide password */}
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

            <div className="role-section">
              <span className="field-label">Requested Access Role</span>
              <div className="role-segmented">
                {(
                  [
                    { id: 'Admin', label: 'Admin • Full Control' },
                    { id: 'Write', label: 'Write • Edit & Stock' },
                    { id: 'Reader', label: 'Reader • View Only' },
                  ] as const satisfies ReadonlyArray<{ id: UserRole; label: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={role === item.id ? 'active' : ''}
                    onClick={() => setRole(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <small>
                Roles determine permissions for franchises, branches, and stock adjustments.
              </small>
            </div>

            <label className="terms-check">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
              />
              <span>
                I agree to the <a href="#terms">Terms of Service</a> and{' '}
                <a href="#privacy">Operational Privacy Policy</a>
              </span>
            </label>

            <button
              type="submit"
              className="primary-btn"
              disabled={!acceptedTerms || loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}{' '}
              <ArrowRight size={16} />
            </button>

            <p className="signin-link">
              Already have an account?{' '}
              <a
                href="#signin"
                onClick={(e) => {
                  if (onSwitchToLogin) {
                    e.preventDefault();
                    onSwitchToLogin();
                  }
                }}
              >
                Sign In
              </a>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}