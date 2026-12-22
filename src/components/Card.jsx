import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  ChatCircle,
  ShareNetwork,
  Check,
} from '@phosphor-icons/react';
import { togglelike, mylikes, getlikes } from '../../appwrite/likes.js';
import { getcommentsbypostid } from '../../appwrite/comment.js';
import { getUser } from '../../appwrite/auth.js';
import {
  calculateReadingTime,
  copyTextSafely,
  extractExcerpt,
  formatEditorialDate,
} from '../utils/editorialUtils.js';
import CoverImage from './ui/CoverImage.jsx';

const Card = ({
  _id,
  title,
  content,
  excerpt,
  subtitle,
  featuredImage,
  likes = 0,
  commentsCount = 0,
  userId,
  authorName,
  topic,
  createdAt,
  readTime,
}) => {
  const [likeCount, setLikeCount] = useState(likes || 0);
  const [commentCount, setCommentCount] = useState(commentsCount || 0);
  const [isLiked, setIsLiked] = useState(false);
  const [isLoadingLike, setIsLoadingLike] = useState(false);
  const [resolvedAuthor, setResolvedAuthor] = useState(authorName || '');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (authorName) {
      setResolvedAuthor(authorName);
      return;
    }
    if (!userId) return;
    let active = true;
    getUser(userId)
      .then((res) => {
        if (active && res.success && res.data?.name) {
          setResolvedAuthor(res.data.name);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [userId, authorName]);

  useEffect(() => {
    setCommentCount(commentsCount || 0);
  }, [commentsCount]);

  useEffect(() => {
    if (!_id) return;
    let active = true;
    getlikes(_id)
      .then((res) => {
        if (active && res.success && typeof res.data?.data === 'number') {
          setLikeCount(res.data.data);
        }
      })
      .catch(() => {});

    getcommentsbypostid(_id)
      .then((res) => {
        if (active && res.success && Array.isArray(res.data?.data)) {
          setCommentCount(res.data.data.length);
        }
      })
      .catch(() => {});

    mylikes()
      .then((res) => {
        if (active && res.success && Array.isArray(res.data?.data)) {
          const found = res.data.data.some((item) => item.postId === _id);
          setIsLiked(found);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [_id]);

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLoadingLike) return;

    setIsLoadingLike(true);
    const optimisticLiked = !isLiked;
    setIsLiked(optimisticLiked);
    setLikeCount((prev) => Math.max(0, prev + (optimisticLiked ? 1 : -1)));

    try {
      const res = await togglelike({ postId: _id });
      if (res.success) {
        const countRes = await getlikes(_id);
        if (countRes.success && typeof countRes.data?.data === 'number') {
          setLikeCount(countRes.data.data);
        }
      } else {
        setIsLiked(!optimisticLiked);
        setLikeCount((prev) => Math.max(0, prev + (optimisticLiked ? -1 : 1)));
      }
    } catch {
      setIsLiked(!optimisticLiked);
      setLikeCount((prev) => Math.max(0, prev + (optimisticLiked ? -1 : 1)));
    } finally {
      setIsLoadingLike(false);
    }
  };

  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/post/${_id}`;
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const displayAuthor = resolvedAuthor || 'Nexus Writer';
  const initials = displayAuthor
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const minutes = calculateReadingTime(content || excerpt || subtitle, readTime);
  const summary = excerpt || subtitle || extractExcerpt(content || '', 150);

  return (
    <article className="group py-5 sm:py-7 border-b border-[#222228] transition-colors">
      <div className="flex items-start justify-between gap-3.5 sm:gap-7">
        {/* Main Editorial Column */}
        <div className="flex-1 min-w-0">
          {/* Unboxed Author + Metadata Line */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-2">
            <span
              aria-hidden="true"
              className="w-5 h-5 rounded-full bg-[#18181D] border border-[#222228] font-mono text-[10px] text-[#A1A1AA] inline-flex items-center justify-center shrink-0"
            >
              {initials}
            </span>
            <span className="font-medium text-[#F4F4F5] truncate max-w-[140px] sm:max-w-none">{displayAuthor}</span>
            <span className="text-[#71717A]" aria-hidden="true">·</span>
            <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
              {formatEditorialDate(createdAt)}
            </span>
            <span className="text-[#71717A]" aria-hidden="true">·</span>
            <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
              {minutes} min read
            </span>
            {topic && (
              <>
                <span className="text-[#71717A]" aria-hidden="true">·</span>
                <span className="font-mono text-[11px] text-[#A1A1AA]">{topic}</span>
              </>
            )}
          </div>

          {/* Newsreader Title & 2-Line Excerpt */}
          <Link to={`/post/${_id}`} className="block focus-visible:outline-2 focus-visible:outline-[#E85D3F] rounded">
            <h2 className="font-serif-display text-lg sm:text-[23px] font-medium text-[#F4F4F5] group-hover:text-[#E85D3F] transition-colors leading-[1.22] mb-1.5 sm:mb-2 line-clamp-2 break-words">
              {title}
            </h2>
            {summary && (
              <p className="text-[13px] sm:text-sm text-[#A1A1AA] leading-relaxed line-clamp-2 mb-3.5 sm:mb-4">
                {summary}
              </p>
            )}
          </Link>

          {/* Action Row */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleLike}
                disabled={isLoadingLike}
                aria-label={isLiked ? `Unlike ${title}` : `Like ${title}`}
                aria-pressed={isLiked}
                className={`inline-flex items-center gap-1.5 text-xs font-mono tabular-nums transition-all active:scale-95 ${
                  isLiked
                    ? 'text-[#E85D3F]'
                    : 'text-[#71717A] hover:text-[#F4F4F5]'
                }`}
              >
                <Heart size={18} weight={isLiked ? 'fill' : 'regular'} />
                <span>{likeCount}</span>
              </button>

              <Link
                to={`/post/${_id}#discussion`}
                aria-label={`View discussion for ${title}`}
                className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-[#71717A] hover:text-[#F4F4F5] transition-colors"
              >
                <ChatCircle size={18} weight="regular" />
                <span>{commentCount}</span>
              </Link>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label={`Copy link to ${title}`}
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#121216] hover:bg-[#18181D] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={13} weight="bold" className="text-[#22C55E]" />
                    <span className="text-[#22C55E]">Copied</span>
                  </>
                ) : (
                  <>
                    <ShareNetwork size={14} />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Optional 16:10 Cover Thumbnail */}
        {featuredImage && (
          <Link
            to={`/post/${_id}`}
            tabIndex={-1}
            className="block w-20 h-16 sm:w-40 sm:h-[100px] rounded-xl overflow-hidden border border-[#222228] bg-[#18181D] shrink-0 self-center"
          >
            <CoverImage
              src={featuredImage}
              alt={title}
              className="transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </Link>
        )}
      </div>
    </article>
  );
};

export default Card;
