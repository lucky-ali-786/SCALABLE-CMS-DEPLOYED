import React, { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { getAllPosts } from '../appwrite/config.js';
import WorkspaceShell from '../src/components/WorkspaceShell.jsx';
import FeedView from '../src/components/FeedView.jsx';

const Allposts = () => {
  const outletContext = useOutletContext() || {};
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('search') || searchParams.get('topic') || '';

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, []);

  return (
    <WorkspaceShell stories={stories} onOpenPalette={outletContext.openPalette}>
      <FeedView
        stories={stories}
        loading={loading}
        headingTitle="Explore Stories"
        initialQuery={initialQuery}
        onOpenPalette={outletContext.openPalette}
      />
    </WorkspaceShell>
  );
};

export default Allposts;
