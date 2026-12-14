import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Fire, BookOpenText } from '@phosphor-icons/react';
import { trendingposts } from '../appwrite/likes.js';
import WorkspaceShell from '../src/components/WorkspaceShell.jsx';
import Card from '../src/components/Card.jsx';
import { FeedRowSkeleton } from '../src/components/ui/Skeleton.jsx';

const Trendingposts = () => {
  const outletContext = useOutletContext() || {};
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchTrending = async () => {
      setLoading(true);
      try {
        const response = await trendingposts();
        if (!active) return;
        if (response.success && Array.isArray(response.data?.data)) {
          setPosts(response.data.data);
        } else {
          setPosts([]);
        }
      } catch {
        if (active) setPosts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchTrending();
    return () => {
      active = false;
    };
  }, []);

  return (
    <WorkspaceShell stories={posts} onOpenPalette={outletContext.openPalette}>
      <div className="px-4 sm:px-7 py-6 sm:py-7 border-b border-[#222228]">
        <div className="flex items-center gap-2 font-mono text-xs text-[#E85D3F] mb-2">
          <Fire size={14} weight="fill" />
          <span>Most Discussed</span>
        </div>
        <h1 className="font-serif-display text-2xl sm:text-3xl text-[#F4F4F5] mb-1.5">
          Trending Stories
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          Essays and technical notes drawing the strongest reader engagement across Nexus.
        </p>
      </div>

      <div className="px-4 sm:px-7">
        {loading ? (
          <div>
            <FeedRowSkeleton />
            <FeedRowSkeleton />
            <FeedRowSkeleton />
          </div>
        ) : posts.length > 0 ? (
          <div>
            {posts.map((post, idx) => (
              <div key={post._id} className="flex items-start gap-2.5 sm:gap-4">
                <span className="font-mono text-xs text-[#71717A] tabular-nums pt-6 sm:pt-8 w-5 sm:w-6 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="flex-1 min-w-0">
                  <Card {...post} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center max-w-sm mx-auto">
            <div className="w-11 h-11 rounded-xl bg-[#121216] border border-[#222228] flex items-center justify-center text-[#71717A] mx-auto mb-4">
              <BookOpenText size={20} />
            </div>
            <h2 className="font-serif-display text-2xl text-[#F4F4F5] mb-2">
              No trending stories yet
            </h2>
            <p className="text-sm text-[#A1A1AA] mb-6">
              Explore the full archive or publish the first essay of the week.
            </p>
            <Link
              to="/all-posts"
              className="px-4 py-2 rounded-lg bg-[#121216] border border-[#222228] hover:border-[#32323C] text-sm font-medium text-[#F4F4F5] transition-colors"
            >
              Browse Archive
            </Link>
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
};

export default Trendingposts;
