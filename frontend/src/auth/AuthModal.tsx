import { useState, type FormEvent } from 'react';
import type { AuthUser } from '@/auth/useAuth';

interface AuthModalProps {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<boolean>;
  onRegister: (email: string, username: string, password: string) => Promise<{ ok: boolean; message: string; devOtp?: string }>;
  onVerifyOtp: (email: string, code: string) => Promise<boolean>;
  onLogout: () => void;
}

export function AuthModal({
  user,
  loading,
  error,
  onClose,
  onLogin,
  onRegister,
  onVerifyOtp,
  onLogout,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'otp'>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setInfo(null);
    if (mode === 'login') {
      const ok = await onLogin(email, password);
      if (ok) onClose();
    } else if (mode === 'register') {
      const res = await onRegister(email, username, password);
      if (res.ok) {
        setInfo(res.devOtp ? `${res.message} (Code dev : ${res.devOtp})` : res.message);
        setMode('otp');
      }
    } else {
      const ok = await onVerifyOtp(email, otp);
      if (ok) onClose();
    }
  };

  return (
    <div className="lh-modal-backdrop" onClick={onClose}>
      <div className="lh-card lh-modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="lh-display" style={{ margin: 0, fontSize: '1.25rem' }}>
            {user ? '👤 Mon compte LudoHub' : mode === 'login' ? '🔑 Connexion' : mode === 'register' ? '✨ Créer un compte' : '✉️ Vérification OTP'}
          </h2>
          <button type="button" className="lh-btn lh-btn-sm" onClick={onClose}>
            Fermer
          </button>
        </div>

        {user ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="lh-card-tonal" style={{ padding: 14 }}>
              <div style={{ fontWeight: 700 }}>{user.username}</div>
              <div style={{ fontSize: '0.88rem', color: 'var(--ds-color-on-surface-variant)' }}>{user.email}</div>
              <div style={{ fontSize: '0.84rem', marginTop: 8, color: 'var(--ds-color-success)' }}>
                ✅ Progression synchronisée automatiquement avec l’API Symfony.
              </div>
            </div>
            <button
              type="button"
              className="lh-btn lh-btn-danger"
              onClick={() => {
                onLogout();
                onClose();
              }}
            >
              Se déconnecter (passer en mode Invité)
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: '0.88rem', color: 'var(--ds-color-on-surface-variant)' }}>
              Tu joues actuellement en <strong>mode Invité</strong> (sauvegarde locale). Connecte-toi ou inscris-toi
              pour synchroniser ta progression sur tous tes appareils.
            </div>

            {mode !== 'otp' && (
              <div className="lh-chip-row">
                <button
                  type="button"
                  className={`lh-chip ${mode === 'login' ? 'is-active' : ''}`}
                  onClick={() => setMode('login')}
                >
                  Connexion
                </button>
                <button
                  type="button"
                  className={`lh-chip ${mode === 'register' ? 'is-active' : ''}`}
                  onClick={() => setMode('register')}
                >
                  Inscription (OTP)
                </button>
              </div>
            )}

            {mode === 'register' && (
              <input
                type="text"
                className="lh-search"
                style={{ maxWidth: 'none' }}
                placeholder="Pseudo"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            )}

            <input
              type="email"
              className="lh-search"
              style={{ maxWidth: 'none' }}
              placeholder="Adresse e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {mode !== 'otp' ? (
              <input
                type="password"
                className="lh-search"
                style={{ maxWidth: 'none' }}
                placeholder="Mot de passe (8+ caractères)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
            ) : (
              <input
                type="text"
                className="lh-search"
                style={{ maxWidth: 'none', letterSpacing: '0.25em', textAlign: 'center' }}
                placeholder="Code OTP à 6 chiffres"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                required
              />
            )}

            {info && <div className="lh-pill lh-pill-success">{info}</div>}
            {error && <div className="lh-pill lh-pill-error">{error}</div>}

            <button type="submit" className="lh-btn lh-btn-primary" disabled={loading}>
              {loading
                ? 'Patiente...'
                : mode === 'login'
                  ? 'Se connecter'
                  : mode === 'register'
                    ? 'Recevoir mon code OTP'
                    : 'Valider le code OTP'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
