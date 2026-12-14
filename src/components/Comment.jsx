import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  PencilSimple,
  Trash,
  PaperPlaneRight,
  ChatCircleText,
} from '@phosphor-icons/react';
import {
  createcomment,
  updatecomment,
  deletecomment,
  getcommentsbypostid,
} from '../../appwrite/comment.js';
import Toast from './Toast.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import { CommentSkeleton } from './ui/Skeleton.jsx';
import { formatRelativeTime } from '../utils/editorialUtils.js';

function Comment({ postId, postAuthorId, onCountChange }) {
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    commentId: null,
    isLoading: false,
  });

  const textareaRef = useRef(null);
  const userData = useSelector((state) => state.auth.userData);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getcommentsbypostid(postId);
      if (response.success && Array.isArray(response.data?.data)) {
        setComments(response.data.data);
        onCountChange?.(response.data.data.length);
      } else {
        setComments([]);
        onCountChange?.(0);
      }
    } catch {
      setComments([]);
      onCountChange?.(0);
    } finally {
      setLoading(false);
    }
  }, [postId, onCountChange]);

  useEffect(() => {
    if (postId) {
      fetchComments();
    }
  }, [postId, fetchComments]);

  const autoResize = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  };

  const handleAddComment = async (e) => {
    e?.preventDefault?.();

    if (!userData) {
      setToast({ message: 'Please sign in to join the discussion.', type: 'warning' });
      return false;
    }

    if (!commentText.trim()) {
      setToast({ message: 'Write a note before posting.', type: 'warning' });
      return false;
    }

    setSubmitting(true);
    try {
      const response = await createcomment({ postId, content: commentText.trim() });
      if (response.success) {
        setCommentText('');
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
        setToast({ message: 'Note added to the discussion.', type: 'success' });
        await fetchComments();
        return true;
      }
      setToast({ message: response.message || 'Could not post comment.', type: 'error' });
      return false;
    } catch {
      setToast({ message: 'Could not post comment.', type: 'error' });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editText.trim()) {
      setToast({ message: 'Comment cannot be empty.', type: 'warning' });
      return;
    }

    try {
      const response = await updatecomment({ commentId, content: editText.trim() });
      if (response.success) {
        setEditingId(null);
        setEditText('');
        setToast({ message: 'Comment updated.', type: 'success' });
        await fetchComments();
      } else {
        setToast({ message: response.message || 'Failed to update comment.', type: 'error' });
      }
    } catch {
      setToast({ message: 'Failed to update comment.', type: 'error' });
    }
  };

  const confirmDelete = async () => {
    const targetId = confirmModal.commentId;
    setConfirmModal((prev) => ({ ...prev, isLoading: true }));

    try {
      const response = await deletecomment(targetId);
      if (response.success) {
        await fetchComments();
        setToast({ message: 'Comment removed.', type: 'success' });
        setConfirmModal({ isOpen: false, commentId: null, isLoading: false });
      } else {
        setToast({ message: response.message || 'Failed to delete comment.', type: 'error' });
      }
    } catch {
      setToast({ message: 'Failed to delete comment.', type: 'error' });
    } finally {
      setConfirmModal((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const getAuthorName = (userDetails) =>
    userDetails && userDetails.length > 0 ? userDetails[0].name : 'Reader';

  const getAuthorInitials = (userDetails) =>
    getAuthorName(userDetails)
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  return (
    <div>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title="Delete comment?"
        message="This removes your note from the discussion thread permanently."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmModal({ isOpen: false, commentId: null, isLoading: false })}
        isLoading={confirmModal.isLoading}
      />

      {/* Discussion Header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="font-serif-display text-2xl text-[#F4F4F5]">Discussion</h2>
          <span className="font-mono text-xs tabular-nums text-[#71717A]">
            {comments.length}
          </span>
        </div>

        <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[#71717A]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
          <span>Live</span>
        </div>
      </div>

      {/* Auto-Expanding Comment Composer */}
      {userData ? (
        <form onSubmit={handleAddComment} className="mb-8">
          <div className="rounded-xl border transition-colors focus-within:border-[#E85D3F] bg-[#121216] border-[#222228]">
            <textarea
              ref={textareaRef}
              value={commentText}
              onChange={(e) => {
                setCommentText(e.target.value);
                autoResize(e.target);
              }}
              placeholder="Add a thoughtful response to this story…"
              aria-label="Write a comment"
              rows={2}
              className="w-full px-4 pt-3.5 pb-2 bg-transparent text-sm resize-none focus:outline-none text-[#F4F4F5] placeholder-[#71717A]"
            />
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#222228]">
              <span className="font-mono text-[11px] text-[#71717A]">
                Commenting as {userData.name || 'Writer'}
              </span>
              <button
                type="submit"
                disabled={submitting || !commentText.trim()}
                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#E85D3F] hover:bg-[#F26D50] text-xs font-medium text-[#FFFFFF] whitespace-nowrap transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <PaperPlaneRight size={13} weight="fill" />
                <span>{submitting ? 'Posting…' : 'Respond'}</span>
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-8 p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#121216] border-[#222228] text-[#A1A1AA]">
          <p className="text-sm">Sign in to share your thoughts and reply to the author.</p>
          <Link
            to="/login"
            className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg bg-[#E85D3F] hover:bg-[#F26D50] text-xs font-medium text-[#FFFFFF] whitespace-nowrap transition-colors"
          >
            Sign In
          </Link>
        </div>
      )}

      {/* Hairline-Separated Comments List */}
      <div>
        {loading ? (
          <div>
            <CommentSkeleton />
            <CommentSkeleton />
          </div>
        ) : comments.length > 0 ? (
          <div className="divide-y divide-[#222228]">
            {comments.map((comment) => {
              const commentUserId = comment.userDetails?.[0]?._id;
              const isPostAuthor = postAuthorId && commentUserId === postAuthorId;
              const canManage =
                userData &&
                commentUserId &&
                (userData._id === commentUserId || userData.role === 'admin');

              return (
                <div key={comment._id} className="py-5">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-full border flex items-center justify-center font-mono text-[10px] shrink-0 bg-[#18181D] border-[#222228] text-[#A1A1AA]">
                        {getAuthorInitials(comment.userDetails)}
                      </span>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-medium text-[#F4F4F5]">
                          {getAuthorName(comment.userDetails)}
                        </span>
                        {isPostAuthor && (
                          <span className="font-mono text-[10px] text-[#E85D3F]">Author</span>
                        )}
                        <span className="text-[#71717A]" aria-hidden="true">·</span>
                        <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                          {formatRelativeTime(comment.createdAt)}
                        </span>
                      </div>
                    </div>

                    {canManage && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(comment._id);
                            setEditText(comment.content);
                          }}
                          aria-label="Edit comment"
                          className="p-1.5 rounded-lg text-[#71717A] hover:text-[#F4F4F5] hover:bg-[#18181D] transition-colors"
                        >
                          <PencilSimple size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmModal({
                              isOpen: true,
                              commentId: comment._id,
                              isLoading: false,
                            })
                          }
                          aria-label="Delete comment"
                          className="p-1.5 rounded-lg text-[#71717A] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                        >
                          <Trash size={15} />
                        </button>
                      </div>
                    )}
                  </div>

                  {editingId === comment._id ? (
                    <div className="pl-9 space-y-2.5 mt-2">
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        rows={3}
                        className="w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:border-[#E85D3F] resize-none bg-[#121216] border-[#222228] text-[#F4F4F5]"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditComment(comment._id)}
                          className="px-3 py-1.5 rounded-lg bg-[#E85D3F] hover:bg-[#F26D50] text-xs font-medium text-[#FFFFFF] transition-colors"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setEditText('');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#222228] text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="pl-9 text-sm leading-relaxed text-[#D4D4D8]">
                      {comment.content}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center">
            <div className="w-10 h-10 rounded-xl border bg-[#121216] border-[#222228] text-[#71717A] flex items-center justify-center mx-auto mb-3">
              <ChatCircleText size={19} />
            </div>
            <p className="font-serif-display text-lg mb-1 text-[#F4F4F5]">No responses yet</p>
            <p className="text-xs text-[#71717A]">
              Start the conversation with a note in the margins.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Comment;