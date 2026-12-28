import { useEffect, useRef, useState } from 'react';
import './App.css';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { login, logout } from './store/authSlice.js';
import { getCurrentUser } from '../appwrite/auth.js';
import { getAllPosts } from '../appwrite/config.js';
import { ThemeProvider } from './context/ThemeContext.jsx';
import Headers from './components/Headers.jsx';
import Footers from './components/Footers.jsx';
import CommandPalette from './components/ui/CommandPalette.jsx';

function AppShell() {
  const [loading, setLoading] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteStories, setPaletteStories] = useState([]);
  const authBootstrappedRef = useRef(false);

  const dispatch = useDispatch();
  const loggedIn = useSelector((state) => state.auth?.status);
  const location = useLocation();

  useEffect(() => {
    if (authBootstrappedRef.current) return;
    authBootstrappedRef.current = true;

    getCurrentUser()
      .then((res) => {
        if (res.success && res.data) {
          dispatch(login(res.data));
        } else {
          dispatch(logout());
        }
      })
      .catch(() => {
        dispatch(logout());
      })
      .finally(() => {
        setLoading(false);
      });
  }, [dispatch]);

  useEffect(() => {
    if (!paletteOpen) return undefined;

    let active = true;
    getAllPosts()
      .then((res) => {
        if (!active) return;
        if (res.success && Array.isArray(res.data)) {
          setPaletteStories(res.data);
        }
      })
      .catch(() => {
        void 0;
      });

    return () => {
      active = false;
    };
  }, [paletteOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isLanding =
    (location.pathname === '/' && !loggedIn && !location.search.includes('view=feed')) ||
    location.pathname === '/about';
  const isAuthPage = ['/login', '/signup', '/verify-otp', '/googlelogin'].includes(
    location.pathname
  );
  const showPublicChrome = isLanding || isAuthPage;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0C] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 rounded-full border-2 border-[#222228] border-t-[#E85D3F] animate-spin" />
          <span className="font-mono text-xs text-[#71717A]">Loading Nexus…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0C] text-[#F4F4F5] transition-colors duration-200">
      {showPublicChrome && <Headers />}

      <main className="flex-1 w-full">
        <Outlet context={{ openPalette: () => setPaletteOpen(true) }} />
      </main>

      {isLanding && <Footers />}

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        stories={paletteStories}
      />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <AppShell />
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
