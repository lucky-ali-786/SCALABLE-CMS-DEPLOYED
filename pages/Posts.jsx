import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Sun,
  Moon,
  Heart,
  ChatCircle,
  LinkSimple,
  Check,
  PencilSimple,
  Trash,
  BookOpenText,
} from '@phosphor-icons/react';
import { getPost, deletePost } from '../appwrite/config.js';
import { getUser } from '../appwrite/auth.js';
import { togglelike, getlikes, mylikes } from '../appwrite/likes.js';
import Comment from '../src/components/Comment.jsx';
import SafeHTML from '../src/utils/Safehtml.jsx';
import CoverImage from '../src/components/ui/CoverImage.jsx';
import ConfirmModal from '../src/components/ConfirmModal.jsx';
import Toast from '../src/components/Toast.jsx';
import { ArticleReaderSkeleton } from '../src/components/ui/Skeleton.jsx';
import { useTheme } from '../src/context/ThemeContext.jsx';
import {
  calculateReadingTime,
  copyTextSafely,
  formatEditorialDate,
} from '../src/utils/editorialUtils.js';

export default function Post() {
  const { _id } = useParams();
  const navigate = useNavigate();
  const userData = useSelector((state) => state.auth.userData);
  const { theme, toggleTheme } = useTheme();
  const paperMode = theme === 'light';

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authorName, setAuthorName] = useState('');
  const [readProgress, setReadProgress] = useState(0);

  const [likeCount, setLikeCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [commentsCount, setCommentsCount] = useState(0);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState(null);

  const isAuthor =
    post && userData
      ? post.userId === userData._id || userData.role === 'admin'
      : false;

  // Reading progress bar listener
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
      } else {
        setReadProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Load post strictly from database
  useEffect(() => {
    if (!_id) {
      navigate('/');
      return;
    }

    let active = true;
    setLoading(true);

    getPost(_id)
      .then(async (res) => {
        if (!active) return;
        if (res.success && res.data) {
          setPost(res.data);
          setLikeCount(res.data.likes || 0);
          if (res.data.authorName) {
            setAuthorName(res.data.authorName);
          } else if (res.data.userId) {
            const u = await getUser(res.data.userId);
            if (active && u.success && u.data?.name) {
              setAuthorName(u.data.name);
            }
          }
          const likesRes = await getlikes(_id);
          if (active && likesRes.success && typeof likesRes.data?.data === 'number') {
            setLikeCount(likesRes.data.data);
          }
          const myLikesRes = await mylikes();
          if (active && myLikesRes.success && Array.isArray(myLikesRes.data?.data)) {
            setIsLiked(myLikesRes.data.data.some((item) => item.postId === _id));
          }
        } else {
          setPost(null);
        }
      })
      .catch(() => {
        if (active) setPost(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [_id, navigate]);

  const handleToggleLike = async () => {
    if (!post) return;
    const optimistic = !isLiked;
    setIsLiked(optimistic);
    setLikeCount((prev) => Math.max(0, prev + (optimistic ? 1 : -1)));
    try {
      const res = await togglelike({ postId: post._id });
      if (res.success) {
        const countRes = await getlikes(post._id);
        if (countRes.success && typeof countRes.data?.data === 'number') {
          setLikeCount(countRes.data.data);
        }
      } else {
        setIsLiked(!optimistic);
        setLikeCount((prev) => Math.max(0, prev + (optimistic ? -1 : 1)));
      }
    } catch {
      setIsLiked(!optimistic);
      setLikeCount((prev) => Math.max(0, prev + (optimistic ? -1 : 1)));
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyTextSafely(window.location.href);
    if (ok) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1600);
    }
  };

  const deleteHandler = async () => {
    setDeleting(true);
    try {
      const res = await deletePost(_id);
      if (res.success) {
        navigate('/all-posts');
      } else {
        setToast({ message: res.message || 'Could not delete story.', type: 'error' });
      }
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0C]">
        <ArticleReaderSkeleton />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#0A0A0C] flex items-center justify-center px-5">
        <div className="text-center max-w-sm">
          <div className="w-12 h-12 rounded-xl bg-[#121216] border border-[#222228] flex items-center justify-center text-[#71717A] mx-auto mb-4">
            <BookOpenText size={22} />
          </div>
          <h1 className="font-serif-display text-2xl text-[#F4F4F5] mb-2">Story not found</h1>
          <p className="text-sm text-[#A1A1AA] mb-6">
            This story may have been moved or removed by its author.
          </p>
          <Link
            to="/all-posts"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121216] border border-[#222228] hover:border-[#32323C] text-sm font-medium text-[#F4F4F5] transition-colors"
          >
            <ArrowLeft size={15} />
            <span>Back to Stories</span>
          </Link>
        </div>
      </div>
    );
  }

  const displayAuthor = authorName || post.authorName || 'Nexus Writer';
  const initials = displayAuthor
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const minutes = calculateReadingTime(post.content, post.readTime);

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F4F4F5] transition-colors duration-200">
      {/* Fixed 2px Terracotta Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-[#E85D3F] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${readProgress / 100})` }}
        />
      </div>

      {/* Top Reader Utility Bar */}
      <div className="sticky top-0 z-30 border-b backdrop-blur-md bg-[#0A0A0C]/90 border-[#222228] transition-colors">
        <div className="w-full px-3.5 sm:px-10 lg:px-14 h-14 flex items-center justify-between gap-2.5 sm:gap-4">
          <Link
            to="/all-posts"
            className="inline-flex items-center gap-1.5 sm:gap-2 text-sm font-medium whitespace-nowrap text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Stories</span>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {isAuthor && (
              <>
                <Link
                  to={`/edit-post/${post._id}`}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border bg-[#121216] border-[#222228] text-xs font-medium text-[#F4F4F5] hover:border-[#32323C] whitespace-nowrap transition-colors"
                >
                  <PencilSimple size={14} />
                  <span>Edit</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  aria-label="Delete story"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 text-xs font-medium text-[#EF4444] hover:bg-[#EF4444]/15 transition-colors"
                >
                  <Trash size={14} />
                </button>
              </>
            )}

            {/* Global Obsidian Dark / Warm Paper Light Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={paperMode ? 'Switch to Obsidian Dark Mode' : 'Switch to Warm Paper Mode'}
              aria-pressed={paperMode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono whitespace-nowrap bg-[#121216] border-[#222228] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#32323C] transition-colors"
            >
              {paperMode ? (
                <>
                  <Moon size={14} weight="regular" />
                  <span>Obsidian</span>
                </>
              ) : (
                <>
                  <Sun size={14} weight="regular" />
                  <span>Paper</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Wide Editorial Article Column */}
      <main className="w-full max-w-[920px] mx-auto px-4 sm:px-10 pt-8 sm:pt-14 pb-20">
        {/* Story Metadata & Title */}
        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs mb-3.5 sm:mb-4 tabular-nums text-[#71717A]">
            {post.topic && <span className="text-[#E85D3F]">{post.topic}</span>}
            {post.topic && <span aria-hidden="true">·</span>}
            <span>{formatEditorialDate(post.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{minutes} min read</span>
            {post.status === 'inactive' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#F59E0B]">Draft</span>
              </>
            )}
          </div>

          <h1 className="font-serif-display text-[28px] sm:text-[44px] font-medium leading-[1.14] sm:leading-[1.12] tracking-[-0.02em] text-balance break-words mb-4 text-[#F4F4F5]">
            <SafeHTML htmlContent={post.title} inline />
          </h1>

          {post.subtitle && (
            <p className="text-[15px] sm:text-lg leading-relaxed mb-6 text-[#A1A1AA]">
              {post.subtitle}
            </p>
          )}

          {/* Author Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 py-4 border-y border-[#222228]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full border flex items-center justify-center font-mono text-xs font-medium shrink-0 bg-[#121216] border-[#222228] text-[#F4F4F5]">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#F4F4F5] truncate">{displayAuthor}</p>
                <p className="font-mono text-[11px] text-[#71717A] truncate">
                  {post.authorRole || 'Contributor'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#121216] hover:bg-[#18181D] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
              >
                {copiedLink ? (
                  <>
                    <Check size={13} weight="bold" className="text-[#22C55E]" />
                    <span className="text-[#22C55E]">Copied</span>
                  </>
                ) : (
                  <>
                    <LinkSimple size={14} />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* 16:9 Featured Cover Image */}
        {post.featuredImage && (
          <figure className="mb-10">
            <div className="w-full aspect-video rounded-xl overflow-hidden border border-[#222228] bg-[#121216]">
              <CoverImage
                src={post.featuredImage}
                alt={post.title}
                paperMode={paperMode}
              />
            </div>
          </figure>
        )}

        {/* Sanitized Long-Form Editorial Prose */}
        <article className="mb-12">
          <SafeHTML
            htmlContent={post.content}
            paperMode={paperMode}
            enableCodeCopy={true}
          />
        </article>

        {/* Tags */}
        {Array.isArray(post.tags) && post.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs pb-8 text-[#71717A]">
            {post.tags.map((tag, idx) => (
              <React.Fragment key={tag}>
                <Link
                  to={`/all-posts?topic=${encodeURIComponent(tag)}`}
                  className="text-[#A1A1AA] hover:text-[#E85D3F] transition-colors"
                >
                  {tag}
                </Link>
                {idx < post.tags.length - 1 && <span aria-hidden="true">/</span>}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Engagement Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 mb-12 border-y border-[#222228]">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleToggleLike}
              aria-label={isLiked ? 'Unlike story' : 'Like story'}
              aria-pressed={isLiked}
              className={`inline-flex items-center gap-2 text-sm font-mono tabular-nums transition-colors ${
                isLiked ? 'text-[#E85D3F]' : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              <Heart size={20} weight={isLiked ? 'fill' : 'regular'} />
              <span>{likeCount}</span>
            </button>

            <a
              href="#discussion"
              className="inline-flex items-center gap-2 text-sm font-mono tabular-nums text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
            >
              <ChatCircle size={20} weight="regular" />
              <span>{commentsCount}</span>
            </a>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#121216] hover:bg-[#18181D] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
            >
              {copiedLink ? (
                <>
                  <Check size={13} weight="bold" className="text-[#22C55E]" />
                  <span className="text-[#22C55E]">Link Copied</span>
                </>
              ) : (
                <>
                  <LinkSimple size={14} />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Real-Time Discussion Section */}
        <section id="discussion" aria-label="Discussion">
          <Comment
            postId={post._id}
            postAuthorId={post.userId}
            paperMode={paperMode}
            onCountChange={setCommentsCount}
          />
        </section>
      </main>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        title="Delete this story?"
        message="This permanently removes the story and its discussion thread. This action cannot be undone."
        confirmText="Delete Story"
        cancelText="Keep Story"
        onConfirm={deleteHandler}
        onCancel={() => setShowDeleteConfirm(false)}
        isLoading={deleting}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
