import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LandingShowcase from '../src/components/LandingShowcase.jsx';
import WorkspaceShell from '../src/components/WorkspaceShell.jsx';
import FeedView from '../src/components/FeedView.jsx';
import { getAllPosts } from '../appwrite/config.js';
import { NETWORK_ERROR_MESSAGE } from '../src/utils/requestGuard.js';

const Home = () => {
  const outletContext = useOutletContext() || {};
  const loggedIn = useSelector((state) => state.auth?.status);
  const [searchParams] = useSearchParams();
  const forceFeed = searchParams.get('view') === 'feed';

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  const shouldShowFeed = Boolean(loggedIn || forceFeed);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadStories = useCallback(async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAllPosts({ force });
      if (!mountedRef.current) return;
      if (res.success && Array.isArray(res.data)) {
        setStories(res.data);
        setError(null);
      } else {
        setStories([]);
        setError({
          message: res.message || NETWORK_ERROR_MESSAGE,
          status: res.status || 0,
          isRateLimited: Boolean(res.rateLimited || res.status === 429),
        });
      }
    } catch {
      if (!mountedRef.current) return;
      setStories([]);
      setError({
        message: NETWORK_ERROR_MESSAGE,
        status: 0,
        isRateLimited: false,
      });
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!shouldShowFeed) {
      setLoading(false);
      setError(null);
      return;
    }

    loadStories(false);
  }, [shouldShowFeed, loadStories]);

  if (loggedIn || forceFeed) {
    return (
      <WorkspaceShell
        stories={stories}
        onOpenPalette={outletContext.openPalette}
      >
        <FeedView
          stories={stories}
          loading={loading}
          error={error}
          onRetry={() => loadStories(true)}
          onOpenPalette={outletContext.openPalette}
        />
      </WorkspaceShell>
    );
  }

  return <LandingShowcase onOpenPalette={outletContext.openPalette} />;
};

export default Home;
