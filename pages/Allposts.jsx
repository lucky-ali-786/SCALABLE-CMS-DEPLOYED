import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { getAllPosts } from '../appwrite/config.js';
import { NETWORK_ERROR_MESSAGE } from '../src/utils/requestGuard.js';
import WorkspaceShell from '../src/components/WorkspaceShell.jsx';
import FeedView from '../src/components/FeedView.jsx';

const Allposts = () => {
  const outletContext = useOutletContext() || {};
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('search') || searchParams.get('topic') || '';

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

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
    loadStories(false);
  }, [loadStories]);

  return (
    <WorkspaceShell stories={stories} onOpenPalette={outletContext.openPalette}>
      <FeedView
        stories={stories}
        loading={loading}
        error={error}
        onRetry={() => loadStories(true)}
        headingTitle="Explore Stories"
        initialQuery={initialQuery}
        onOpenPalette={outletContext.openPalette}
      />
    </WorkspaceShell>
  );
};

export default Allposts;
