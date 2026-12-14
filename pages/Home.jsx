import React, { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LandingShowcase from '../src/components/LandingShowcase.jsx';
import WorkspaceShell from '../src/components/WorkspaceShell.jsx';
import FeedView from '../src/components/FeedView.jsx';
import { getAllPosts } from '../appwrite/config.js';

const Home = () => {
  const outletContext = useOutletContext() || {};
  const loggedIn = useSelector((state) => state.auth?.status);
  const [searchParams] = useSearchParams();
  const forceFeed = searchParams.get('view') === 'feed';

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  const shouldShowFeed = Boolean(loggedIn || forceFeed);

  useEffect(() => {
    if (!shouldShowFeed) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    getAllPosts()
      .then((res) => {
        if (!active) return;
        if (res.success && Array.isArray(res.data)) {
          setStories(res.data);
        } else {
          setStories([]);
        }
      })
      .catch(() => {
        if (active) setStories([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [shouldShowFeed]);

  if (loggedIn || forceFeed) {
    return (
      <WorkspaceShell
        stories={stories}
        onOpenPalette={outletContext.openPalette}
      >
        <FeedView
          stories={stories}
          loading={loading}
          onOpenPalette={outletContext.openPalette}
        />
      </WorkspaceShell>
    );
  }

  return <LandingShowcase onOpenPalette={outletContext.openPalette} />;
};

export default Home;
