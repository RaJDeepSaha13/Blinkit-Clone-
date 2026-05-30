import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { setupRecaptcha, sendOtp, signInWithGoogle } from '../services/firebase';
import { firebaseLogin as apiFirebaseLogin } from '../services/api';
import useAuthStore from '../store/authStore';

const S = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1500 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
  },
  card: {
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: 24,
    padding: '40px 36px',
    width: '100%',
    maxWidth: 420,
    animation: 'fadeUp 0.4s ease',
  },
  logo: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28, justifyContent: 'center' },
  logoIcon: {
    width: 40, height: 40,
    background: 'url(https://cdn.grofers.com/assets/blinkit/blinkit_logo_header.png) center/contain no-repeat',
    borderRadius: 12,
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  logoText: { fontSize: 24, fontWeight: 900, color: '#fff' },
  title: { fontSize: 26, fontWeight: 800, marginBottom: 6, textAlign: 'center' },
  sub: { fontSize: 14, color: '#888', marginBottom: 32, textAlign: 'center' },
  label: { display: 'block', fontSize: 12, fontWeight: 600, color: '#aaa', marginBottom: 8, letterSpacing: 0.5 },
  input: {
    width: '100%',
    padding: '13px 16px',
    background: '#111',
    border: '1.5px solid #2a2a2a',
    borderRadius: 10,
    color: '#fff',
    fontSize: 15,
    transition: 'border-color 0.2s',
  },
  fieldGroup: { marginBottom: 20 },
  btn: {
    width: '100%',
    padding: '14px',
    background: '#F8C200',
    color: '#000',
    border: 'none',
    borderRadius: 10,
    fontWeight: 800,
    fontSize: 16,
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginTop: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  divider: { display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0' },
  divLine: { flex: 1, height: 1, background: '#2a2a2a' },
  divText: { fontSize: 12, color: '#555', whiteSpace: 'nowrap' },
  gBtn: {
    width: '100%',
    padding: '13px',
    background: 'transparent',
    border: '1.5px solid #2a2a2a',
    borderRadius: 10,
    color: '#fff',
    fontWeight: 600,
    fontSize: 14,
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  otpRow: { display: 'flex', gap: 10 },
  otpInput: {
    flex: 1,
    padding: '13px',
    textAlign: 'center',
    background: '#111',
    border: '1.5px solid #2a2a2a',
    borderRadius: 10,
    color: '#fff',
    fontSize: 20,
    fontWeight: 700,
    width: '100%',
    letterSpacing: 4,
  },
  back: { textAlign: 'center', marginTop: 20, fontSize: 13, color: '#888' },
};

export default function Login() {
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setupRecaptcha('recaptcha-container');
  }, []);

  const handlePhone = async (e) => {
    if (e) e.preventDefault();
    setError('');

    // Phone validation
    if (!/^\d{10}$/.test(phone)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    setLoading(true);
    try {
      const formattedPhone = `+91${phone}`;
      const result = await sendOtp(formattedPhone);
      setConfirmationResult(result);
      setStep('otp');
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const userCredential = await confirmationResult.confirm(otp);
      const firebaseUser = userCredential.user;
      
      const backendUser = await apiFirebaseLogin({
        uid: firebaseUser.uid,
        phoneNumber: firebaseUser.phoneNumber,
        name: firebaseUser.displayName || `User ${firebaseUser.phoneNumber.slice(-4)}`,
        email: firebaseUser.email
      });

      useAuthStore.getState().setUser(backendUser);
      navigate('/');
    } catch (err) {
      setError('Invalid OTP. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const user = await signInWithGoogle();
      
      const backendUser = await apiFirebaseLogin({
        uid: user.uid,
        email: user.email,
        name: user.displayName,
        photoURL: user.photoURL
      });

      useAuthStore.getState().setUser(backendUser);
      navigate('/');
    } catch (err) {
      console.error("Google Login Catch Error:", err);
      // Firebase errors usually have a message or code
      const msg = err.code || err.message || 'Google login failed.';
      setError(`Google login failed: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        {/* Logo */}
        <div style={S.logo}>
          <span style={S.logoText}><span style={{ color: '#F8C200' }}>blink</span><span style={{ color: "black" }}>it</span></span>
        </div>

        {step === 'phone' ? (
          <>
            <h1 style={S.title}>India's Last Minute App</h1>
            <p style={S.sub}>Login or Signup</p>

            {error && <p style={{ color: '#ef4444', fontSize: 13, textAlign: 'center', marginBottom: 16 }}>{error}</p>}

            <form onSubmit={handlePhone}>
              <div style={S.fieldGroup}>
                <label style={S.label}>PHONE NUMBER</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input
                    readOnly
                    value="+91"
                    style={{ ...S.input, width: 64, textAlign: 'center', flexShrink: 0 }}
                  />
                  <input
                    id="phone-input"
                    style={S.input}
                    type="tel"
                    placeholder="10-digit number"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    onFocus={(e) => (e.target.style.borderColor = '#F8C200')}
                    onBlur={(e) => (e.target.style.borderColor = '#2a2a2a')}
                    disabled={loading}
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                style={{ ...S.btn, opacity: loading ? 0.7 : 1 }}
                disabled={loading || phone.length < 10}
                onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = '#d4a600'; }}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#F8C200')}
              >
                {loading ? 'Sending...' : 'Get OTP'}
              </button>
            </form>

            <div style={S.divider}>
              <div style={S.divLine} />
              <span style={S.divText}>or continue with</span>
              <div style={S.divLine} />
            </div>

            <button
              id="google-login"
              style={{ ...S.gBtn, opacity: loading ? 0.7 : 1 }}
              disabled={loading}
              onMouseEnter={(e) => { if (!loading) e.currentTarget.style.borderColor = '#F8C200'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#2a2a2a'; }}
              onClick={handleGoogleLogin}
            >
              <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" /><path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z" /><path fill="#FBBC05" d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z" /><path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" /></svg>
              Continue with Google
            </button>
          </>
        ) : (
          <>
            <h1 style={S.title}>OTP Sent!</h1>
            <p style={S.sub}>Enter the 6-digit OTP sent to +91 {phone}</p>

            {error && <p style={{ color: '#ef4444', fontSize: 13, textAlign: 'center', marginBottom: 16 }}>{error}</p>}

            <form onSubmit={handleOtp}>
              <div style={S.fieldGroup}>
                <label style={S.label}>ENTER OTP</label>
                <input
                  id="otp-input"
                  style={S.otpInput}
                  type="tel"
                  placeholder="••••••"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  onFocus={(e) => (e.target.style.borderColor = '#F8C200')}
                  onBlur={(e) => (e.target.style.borderColor = '#2a2a2a')}
                  disabled={loading}
                  autoFocus
                />
              </div>
              <button
                type="submit"
                style={{ ...S.btn, opacity: (otp.length < 6 || loading) ? 0.6 : 1 }}
                disabled={otp.length < 6 || loading}
                onMouseEnter={(e) => { if (otp.length >= 6 && !loading) e.currentTarget.style.background = '#d4a600'; }}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#F8C200')}
              >
                {loading ? 'Verifying...' : 'Verify & Login'}
              </button>
            </form>

            <div style={S.back}>
              <button
                onClick={() => setStep('phone')}
                style={{ background: 'none', border: 'none', color: '#F8C200', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}
                disabled={loading}
              >
                ← Change number
              </button>
              &nbsp;·&nbsp;
              <button
                onClick={handlePhone}
                style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: 13 }}
                disabled={loading}
              >
                Resend OTP
              </button>
            </div>
          </>
        )}

        <div id="recaptcha-container"></div>

        <p style={{ ...S.back, marginTop: 28 }}>
          <Link to="/" style={{ color: '#F8C200', fontWeight: 600 }}>← Back to Home</Link>
        </p>
      </div>
    </div>
  );
}
