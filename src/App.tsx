import { useState } from 'react';
import { UserSession } from './types/scanner';
import { LoginScreen } from './components/LoginScreen';
import { MainDashboard } from './components/MainDashboard';

const SESSION_STORAGE_KEY = 'thean_pc_active_session_v1';

function loadSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserSession;
    if (parsed && parsed.username && parsed.gmail) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() => loadSession());

  const handleAuthenticated = (newSession: UserSession) => {
    setSession(newSession);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
    } catch {
      // Ignore storage errors
    }
  };

  const handleLogout = () => {
    setSession(null);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  if (!session) {
    return <LoginScreen onAuthenticated={handleAuthenticated} />;
  }

  return <MainDashboard session={session} onLogout={handleLogout} />;
}
