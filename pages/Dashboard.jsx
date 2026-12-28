import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  PencilSimpleLine,
  BookOpenText,
  ChatCircleText,
  Heart,
  ArrowsClockwise,
  WarningCircle,
} from '@phosphor-icons/react';
import { myposts, getAllPosts } from '../appwrite/config.js';
import { getmycomments } from '../appwrite/comment.js';
import { mylikes } from '../appwrite/likes.js';
import { NETWORK_ERROR_MESSAGE } from '../src/utils/requestGuard.js';
import WorkspaceShell from '../src/components/WorkspaceShell.jsx';
import Card from '../src/components/Card.jsx';
import Logoutbtn from '../src/components/Logoutbtn.jsx';
import { FeedRowSkeleton } from '../src/components/ui/Skeleton.jsx';
import { formatEditorialDate } from '../src/utils/editorialUtils.js';

const Dashboard = () => {
  const outletContext = useOutletContext() || {};
  const reduxUser = useSelector((state) => state.auth?.userData);

  const [posts, setPosts] = useState([]);
  const [allPosts, setAllPosts] = useState([]);
  const [likedPostIds, setLikedPostIds] = useState([]);
  const [comments, setComments] = useState([]);
  const [activeTab, setActiveTab] = useState('published');
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadingComments, setLoadingComments] = useState(true);
  const [postsError, setPostsError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadDashboardData = useCallback(async (force = false) => {
    setLoadingPosts(true);
    setLoadingComments(true);
    setPostsError(null);
    try {
      const [myPostsRes, allPostsRes, commentsRes, likesRes] = await Promise.all([
        myposts().catch(() => ({ success: false, message: NETWORK_ERROR_MESSAGE })),
        getAllPosts({ force }).catch(() => ({ success: false, message: NETWORK_ERROR_MESSAGE })),
        getmycomments().catch(() => ({ success: false })),
        mylikes().catch(() => ({ success: false })),
      ]);

      if (!mountedRef.current) return;

      setPosts(myPostsRes.success && Array.isArray(myPostsRes.data) ? myPostsRes.data : []);
      setAllPosts(allPostsRes.success && Array.isArray(allPostsRes.data) ? allPostsRes.data : []);

      const failedRes = !allPostsRes.success
        ? allPostsRes
        : !myPostsRes.success
          ? myPostsRes
          : null;

      if (failedRes) {
        setPostsError({
          message: failedRes.message || NETWORK_ERROR_MESSAGE,
          status: failedRes.status || 0,
          isRateLimited: Boolean(failedRes.rateLimited || failedRes.status === 429),
        });
      }

      setComments(
        commentsRes.success && Array.isArray(commentsRes.data?.data) ? commentsRes.data.data : []
      );
      if (likesRes.success && Array.isArray(likesRes.data?.data)) {
        setLikedPostIds(likesRes.data.data.map((item) => item.postId).filter(Boolean));
      } else {
        setLikedPostIds([]);
      }
    } finally {
      if (mountedRef.current) {
        setLoadingPosts(false);
        setLoadingComments(false);
      }
    }
  }, []);

  useEffect(() => {
    loadDashboardData(false);
  }, [loadDashboardData]);

  const user = reduxUser || { name: 'Independent Writer', email: '' };
  const initials = (user.name || 'W')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const publishedStories = posts.filter((p) => p.status !== 'inactive');
  const draftStories = posts.filter((p) => p.status === 'inactive');
  const likedStories = allPosts.filter((s) => likedPostIds.includes(s._id));
  const totalLikes = posts.reduce((acc, p) => acc + (Number(p.likes) || 0), 0);

  const tabs = [
    { id: 'published', label: 'Published', count: publishedStories.length },
    { id: 'drafts', label: 'Drafts', count: draftStories.length },
    { id: 'liked', label: 'Liked', count: likedStories.length },
    { id: 'comments', label: 'Responses', count: comments.length },
  ];

  return (
    <WorkspaceShell stories={allPosts} onOpenPalette={outletContext.openPalette}>
      <header className="px-4 sm:px-7 pt-7 sm:pt-10 pb-6 sm:pb-8 border-b border-[#222228]">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#121216] border border-[#32323C] flex items-center justify-center font-serif-display text-xl sm:text-2xl text-[#F4F4F5] shrink-0">
            {initials}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => loadDashboardData(true)}
              disabled={loadingPosts}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-[#121216] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors disabled:opacity-55"
            >
              <ArrowsClockwise size={14} className={loadingPosts ? 'animate-spin' : ''} />
              <span>{loadingPosts ? 'Syncing…' : 'Refresh'}</span>
            </button>

            <Link
              to="/add-post"
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg bg-[#121216] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#F4F4F5] transition-colors whitespace-nowrap"
            >
              <PencilSimpleLine size={15} />
              <span>New Story</span>
            </Link>
            <Logoutbtn compact />
          </div>
        </div>

        <h1 className="font-serif-display text-2xl sm:text-4xl text-[#F4F4F5] mb-2 break-words">
          {user.name || 'Independent Writer'}
        </h1>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[#71717A] tabular-nums">
          <span className="text-[#F4F4F5]">
            {publishedStories.length} {publishedStories.length === 1 ? 'Story' : 'Stories'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {totalLikes} {totalLikes === 1 ? 'Like' : 'Likes'}
          </span>
          {user.email && (
            <>
              <span aria-hidden="true">·</span>
              <span className="break-all">{user.email}</span>
            </>
          )}
        </div>
      </header>

      <div className="px-4 sm:px-7 border-b border-[#222228]">
        <div role="tablist" aria-label="Profile sections" className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-3.5 text-sm font-medium whitespace-nowrap transition-colors inline-flex items-center gap-1.5 ${
                  active ? 'text-[#F4F4F5]' : 'text-[#71717A] hover:text-[#A1A1AA]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] tabular-nums text-[#71717A]">
                  {tab.count}
                </span>
                {active && <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[#E85D3F]" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 sm:px-7 pb-16">
        {postsError && !loadingPosts && (
          <div
            role="alert"
            className={`mt-5 px-4 py-3 rounded-xl bg-[#121216] border flex flex-wrap items-center justify-between gap-3 ${
              postsError.isRateLimited ? 'border-[#F59E0B]/40' : 'border-[#EF4444]/40'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <WarningCircle
                size={17}
                className={postsError.isRateLimited ? 'text-[#F59E0B] shrink-0' : 'text-[#EF4444] shrink-0'}
              />
              <span className="text-xs sm:text-sm text-[#D4D4D8] truncate">
                {postsError.message}
              </span>
            </div>
            <button
              type="button"
              onClick={() => loadDashboardData(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18181D] hover:bg-[#222228] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#F4F4F5] transition-colors shrink-0"
            >
              <ArrowsClockwise size={13} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {activeTab === 'published' && (
          loadingPosts ? (
            <div>
              <FeedRowSkeleton />
              <FeedRowSkeleton />
            </div>
          ) : publishedStories.length > 0 ? (
            <div>
              {publishedStories.map((post) => (
                <Card key={post._id} {...post} authorName={post.authorName || user.name} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center max-w-sm mx-auto">
              <div className="w-11 h-11 rounded-xl bg-[#121216] border border-[#222228] flex items-center justify-center text-[#71717A] mx-auto mb-4">
                <BookOpenText size={20} />
              </div>
              <h2 className="font-serif-display text-2xl text-[#F4F4F5] mb-2">
                No published stories yet
              </h2>
              <p className="text-sm text-[#A1A1AA] mb-6">
                Open the studio to write your first essay and share it with readers.
              </p>
              <Link
                to="/add-post"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E85D3F] hover:bg-[#F26D50] text-sm font-medium text-[#FFFFFF] transition-colors"
              >
                <PencilSimpleLine size={15} />
                <span>Start Writing</span>
              </Link>
            </div>
          )
        )}

        {activeTab === 'drafts' && (
          draftStories.length > 0 ? (
            <div>
              {draftStories.map((post) => (
                <div
                  key={post._id}
                  className="py-5 sm:py-6 border-b border-[#222228] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] text-[#F59E0B]">Draft</span>
                    <h3 className="font-serif-display text-lg sm:text-xl text-[#F4F4F5] truncate mt-0.5">
                      {post.title}
                    </h3>
                    <p className="font-mono text-xs text-[#71717A] mt-1 tabular-nums">
                      Updated {formatEditorialDate(post.createdAt)}
                    </p>
                  </div>
                  <Link
                    to={`/edit-post/${post._id}`}
                    className="self-start sm:self-auto px-3.5 py-2 rounded-lg bg-[#121216] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#F4F4F5] whitespace-nowrap"
                  >
                    Continue Editing
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center max-w-sm mx-auto">
              <p className="font-serif-display text-xl text-[#F4F4F5] mb-1.5">No drafts in progress</p>
              <p className="text-sm text-[#71717A]">
                Save any story with Draft Only visibility in the studio to polish it privately before release.
              </p>
            </div>
          )
        )}

        {activeTab === 'liked' && (
          loadingPosts ? (
            <div>
              <FeedRowSkeleton />
              <FeedRowSkeleton />
            </div>
          ) : likedStories.length > 0 ? (
            <div>
              {likedStories.map((story) => (
                <Card key={story._id} {...story} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center max-w-sm mx-auto">
              <div className="w-11 h-11 rounded-xl bg-[#121216] border border-[#222228] flex items-center justify-center text-[#71717A] mx-auto mb-4">
                <Heart size={20} />
              </div>
              <h2 className="font-serif-display text-xl text-[#F4F4F5] mb-1.5">
                No liked stories yet
              </h2>
              <p className="text-sm text-[#71717A]">
                Stories you like across Nexus will be collected here.
              </p>
            </div>
          )
        )}

        {activeTab === 'comments' && (
          loadingComments ? (
            <div className="py-8">
              <FeedRowSkeleton />
            </div>
          ) : comments.length > 0 ? (
            <div className="divide-y divide-[#222228]">
              {comments.map((comment, idx) => (
                <div key={comment._id || idx} className="py-5">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#71717A] mb-2 tabular-nums">
                    <span className="truncate">On {comment.postDetails?.[0]?.title || 'Story'}</span>
                    <span className="shrink-0">{formatEditorialDate(comment.createdAt)}</span>
                  </div>
                  <p className="text-sm text-[#D4D4D8] leading-relaxed break-words">
                    {comment.content || comment.text || comment.comment || ''}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center max-w-sm mx-auto">
              <div className="w-11 h-11 rounded-xl bg-[#121216] border border-[#222228] flex items-center justify-center text-[#71717A] mx-auto mb-4">
                <ChatCircleText size={20} />
              </div>
              <h2 className="font-serif-display text-xl text-[#F4F4F5] mb-1.5">
                No responses yet
              </h2>
              <p className="text-sm text-[#71717A]">
                Your comments on stories across Nexus will be collected here.
              </p>
            </div>
          )
        )}
      </div>
    </WorkspaceShell>
  );
};

export default Dashboard;
