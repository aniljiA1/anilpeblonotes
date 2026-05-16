import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import './AuthPages.css';

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const { signup, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    const result = await signup(form.name, form.email, form.password);
    if (result.success) {
      toast.success('Account created! Welcome to Peblo.');
      navigate('/workspace');
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__deco" aria-hidden="true">
        <div className="auth-page__deco-circle auth-page__deco-circle--1" />
        <div className="auth-page__deco-circle auth-page__deco-circle--2" />
        <div className="auth-page__deco-circle auth-page__deco-circle--3" />
      </div>

      <div className="auth-card">
        <div className="auth-card__brand">
          <span className="auth-card__star">✦</span>
          <span className="auth-card__brand-name">Peblo Notes</span>
        </div>

        <div className="auth-card__header">
          <h1 className="auth-card__title">Create an account</h1>
          <p className="auth-card__sub">Your AI-powered workspace awaits</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-form__field">
            <label className="auth-form__label">Full name</label>
            <input
              type="text"
              className="input"
              placeholder="John Doe"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              autoComplete="name"
            />
          </div>

          <div className="auth-form__field">
            <label className="auth-form__label">Email address</label>
            <input
              type="email"
              className="input"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              autoComplete="email"
            />
          </div>

          <div className="auth-form__field">
            <label className="auth-form__label">Password</label>
            <div className="auth-form__pw-wrap">
              <input
                type={showPw ? 'text' : 'password'}
                className="input"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                className="auth-form__pw-toggle"
                onClick={() => setShowPw(!showPw)}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary auth-form__submit" disabled={isLoading}>
            {isLoading ? (
              <><Loader2 size={16} className="animate-spin" /> Creating account…</>
            ) : 'Get started'}
          </button>
        </form>

        <p className="auth-card__switch">
          Already have an account?{' '}
          <Link to="/login" className="auth-card__link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
