import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
  ArrowLeft,
  Eye,
  PencilSimpleLine,
  Sparkle,
  Image as ImageIcon,
  X,
  CalendarBlank,
  SlidersHorizontal,
  Check,
} from '@phosphor-icons/react';
import RTE from './RTE.jsx';
import DotMatrixButton from './ui/DotMatrixButton.jsx';
import PixelPromptButton from './ui/PixelPromptButton.jsx';
import CompareSlider from './ui/CompareSlider.jsx';
import SafeHTML from '../utils/Safehtml.jsx';
import Toast from './Toast.jsx';
import {
  createPost,
  updatePost,
  scheduledpost,
  generateBlog,
} from '../../appwrite/config.js';
import {
  calculateReadingTime,
  slugTransform as normalizeSlug,
} from '../utils/editorialUtils.js';

const POSTS = ({ posts }) => {
  const navigate = useNavigate();
  const userData = useSelector((state) => state.auth.userData);

  const [imagePreview, setImagePreview] = useState(posts?.featuredImage || null);
  const [dragActive, setDragActive] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [saveState, setSaveState] = useState(posts ? 'Saved' : 'Draft');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Optional scheduling & settings drawer (backed by createPost / updatePost / scheduledpost)
  const [showSettings, setShowSettings] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);

  // Writing Assist backed strictly by generateBlog (/posts/api/v1/generate-blog)
  const [showAssist, setShowAssist] = useState(false);
  const [assistTopic, setAssistTopic] = useState('');
  const [generatedDraftHtml, setGeneratedDraftHtml] = useState(null);

  const [toast, setToast] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: posts?.title || '',
      content: posts?.content || '',
      slug: posts?.slug || '',
      status: posts?.status || 'active',
    },
  });

  const watchedTitle = watch('title');
  const watchedContent = watch('content');
  const watchedStatus = watch('status');

  const slugTransform = useCallback((value) => normalizeSlug(value), []);

  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === 'title') {
        setValue('slug', slugTransform(value.title), { shouldValidate: true });
      }
      if (name === 'title' || name === 'content') {
        setSaveState('Unsaved changes');
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, slugTransform, setValue]);

  const handleFileSelect = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleFileSelect(file);
      const dt = new DataTransfer();
      dt.items.add(file);
      setValue('image', dt.files);
    }
  };

  const submit = async (data) => {
    if (!userData || !userData._id) {
      setToast({ message: 'Please sign in to publish a story.', type: 'warning' });
      return;
    }

    if (!data.title?.trim()) {
      setToast({ message: 'Add a title before publishing.', type: 'warning' });
      return;
    }

    setIsSubmitting(true);
    const payload = {
      title: data.title.trim(),
      content: data.content || '<p></p>',
      slug: data.slug || slugTransform(data.title),
      status: data.status || 'active',
      userId: userData._id,
      featuredImage: data.image?.[0] || null,
    };

    try {
      const response = posts
        ? await updatePost(posts._id, payload)
        : await createPost(payload);

      if (response.success && response.data?._id) {
        setSaveState('Published');
        navigate(`/post/${response.data._id}`);
      } else {
        setToast({
          message: response.message || 'Could not publish story. Please try again.',
          type: 'error',
        });
      }
    } catch {
      setToast({ message: 'Could not reach the publishing server right now.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Real backend draft generation (/posts/api/v1/generate-blog)
  const handleGenerateDraft = async () => {
    const topic = (assistTopic || getValues('title') || '').trim();

    if (!topic) {
      setToast({
        message: 'Enter a topic or story title first to generate a draft.',
        type: 'warning',
      });
      return false;
    }

    try {
      const response = await generateBlog(topic);
      if (response.success && response.data) {
        setGeneratedDraftHtml(response.data);
        return true;
      }
      setToast({
        message: response.message || 'Could not generate a draft right now.',
        type: 'error',
      });
      return false;
    } catch {
      setToast({
        message: 'Could not reach the writing service right now.',
        type: 'error',
      });
      return false;
    }
  };

  const schedulePostHandler = async () => {
    if (!userData || !userData._id) {
      setToast({ message: 'Please sign in to schedule a story.', type: 'warning' });
      return false;
    }
    if (!scheduledTime) {
      setToast({ message: 'Pick a date and time to schedule.', type: 'warning' });
      return false;
    }
    const title = getValues('title');
    const content = getValues('content');
    const status = getValues('status');

    if (!title?.trim() || !content?.trim()) {
      setToast({ message: 'Add a headline and body content before scheduling.', type: 'warning' });
      return false;
    }

    setIsScheduling(true);
    try {
      const result = await scheduledpost({
        title,
        content,
        status,
        userId: userData._id,
        time: scheduledTime,
        featuredImage: getValues('image')?.[0] || null,
      });

      if (result.success) {
        setToast({ message: 'Story scheduled for publication.', type: 'success' });
        setScheduledTime('');
        setTimeout(() => navigate('/dashboard'), 900);
        return true;
      }
      setToast({ message: result.message || 'Could not schedule story.', type: 'error' });
      return false;
    } catch {
      setToast({ message: 'Could not reach scheduling service right now.', type: 'error' });
      return false;
    } finally {
      setIsScheduling(false);
    }
  };

  const readMins = calculateReadingTime(watchedContent || '');

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F4F4F5]">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <form onSubmit={handleSubmit(submit)}>
        {/* Sticky Composer Studio Bar */}
        <header className="sticky top-0 z-30 bg-[#0A0A0C]/92 backdrop-blur-md border-b border-[#222228]">
          <div className="max-w-[960px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to="/all-posts"
                className="inline-flex items-center gap-1.5 text-sm text-[#A1A1AA] hover:text-[#F4F4F5] whitespace-nowrap transition-colors"
              >
                <ArrowLeft size={16} />
                <span className="hidden sm:inline">Back</span>
              </Link>
              <span className="text-[#222228]" aria-hidden="true">/</span>
              <span className="font-mono text-xs text-[#71717A] tabular-nums truncate">
                {watchedStatus === 'inactive' ? 'Draft' : saveState} · {readMins} min read
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowAssist((prev) => !prev)}
                aria-expanded={showAssist}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium whitespace-nowrap transition-colors ${
                  showAssist
                    ? 'bg-[#E85D3F]/12 border-[#E85D3F]/45 text-[#F4F4F5]'
                    : 'bg-[#121216] border-[#222228] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#32323C]'
                }`}
              >
                <Sparkle size={15} weight={showAssist ? 'fill' : 'regular'} />
                <span className="hidden sm:inline">Generate Draft</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSettings((prev) => !prev)}
                aria-expanded={showSettings}
                aria-label="Publishing settings"
                className={`p-2 rounded-lg border text-xs transition-colors ${
                  showSettings
                    ? 'bg-[#18181D] border-[#32323C] text-[#F4F4F5]'
                    : 'bg-[#121216] border-[#222228] text-[#A1A1AA] hover:text-[#F4F4F5]'
                }`}
              >
                <SlidersHorizontal size={16} />
              </button>

              <button
                type="button"
                onClick={() => setPreviewMode((prev) => !prev)}
                aria-pressed={previewMode}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium whitespace-nowrap transition-colors ${
                  previewMode
                    ? 'bg-[#F4F4F5] text-[#0A0A0C] border-[#F4F4F5]'
                    : 'bg-[#121216] border-[#222228] text-[#A1A1AA] hover:text-[#F4F4F5]'
                }`}
              >
                {previewMode ? <PencilSimpleLine size={15} /> : <Eye size={15} />}
                <span className="hidden sm:inline">{previewMode ? 'Edit' : 'Preview'}</span>
              </button>

              {/* Primary Publish DotMatrixButton */}
              <DotMatrixButton type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? 'Publishing…'
                  : posts
                  ? 'Update Story'
                  : watchedStatus === 'inactive'
                  ? 'Save Draft'
                  : 'Publish Story'}
              </DotMatrixButton>
            </div>
          </div>
        </header>

        {/* Centered 760px Distraction-Free Writing Canvas */}
        <div className="max-w-[760px] mx-auto px-4 sm:px-6 pt-8 pb-24 space-y-6">
          {/* Writing Assist Panel — strictly wired to /posts/api/v1/generate-blog */}
          {showAssist && (
            <section
              aria-label="Draft Generator"
              className="p-5 rounded-2xl bg-[#121216] border border-[#222228] space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif-display text-lg text-[#F4F4F5]">Generate Draft</h2>
                  <p className="text-xs text-[#71717A]">
                    Enter a topic or leave blank to use your story title as the starting brief.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAssist(false)}
                  aria-label="Close draft generator"
                  className="p-1.5 text-[#71717A] hover:text-[#F4F4F5] rounded-lg"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <input
                  type="text"
                  value={assistTopic}
                  onChange={(e) => setAssistTopic(e.target.value)}
                  placeholder={watchedTitle || 'Topic for your draft…'}
                  aria-label="Draft topic"
                  className="flex-1 px-3.5 py-2 rounded-lg bg-[#0A0A0C] border border-[#222228] focus:border-[#E85D3F] text-xs text-[#F4F4F5] placeholder-[#71717A] focus:outline-none"
                />

                <PixelPromptButton
                  variant="accent"
                  icon={Sparkle}
                  loadingLabel="Generating…"
                  successLabel="Draft Ready"
                  onClick={handleGenerateDraft}
                >
                  Generate Draft
                </PixelPromptButton>
              </div>

              {/* CompareSlider: Current Canvas vs. Generated Draft */}
              {generatedDraftHtml && (
                <div className="space-y-3 pt-3 border-t border-[#222228]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-[#A1A1AA]">
                      Compare Current Canvas vs. Generated Draft
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setGeneratedDraftHtml(null)}
                        className="px-2.5 py-1 rounded-lg border border-[#222228] text-xs text-[#A1A1AA] hover:text-[#F4F4F5]"
                      >
                        Dismiss
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setValue('content', generatedDraftHtml, { shouldValidate: true });
                          setGeneratedDraftHtml(null);
                          setToast({ message: 'Generated draft applied to canvas.', type: 'success' });
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#E85D3F] hover:bg-[#F26D50] text-xs font-medium text-[#FFFFFF]"
                      >
                        <Check size={13} weight="bold" />
                        <span>Apply Draft</span>
                      </button>
                    </div>
                  </div>

                  <CompareSlider
                    className="h-[220px]"
                    ariaLabel="Compare current draft with generated draft"
                    leftLabel="Current Canvas"
                    rightLabel="Generated Draft"
                    leftContent={
                      <div
                        data-theme-lock="dark"
                        className="w-full h-full p-6 pt-11 bg-[#0A0A0C] text-xs text-[#A1A1AA] overflow-y-auto"
                      >
                        <SafeHTML
                          htmlContent={watchedContent || '<p>No draft text yet.</p>'}
                        />
                      </div>
                    }
                    rightContent={
                      <div
                        data-theme-lock="light"
                        className="w-full h-full p-6 pt-11 bg-[#FAF9F6] text-xs text-[#18181B] overflow-y-auto"
                      >
                        <SafeHTML htmlContent={generatedDraftHtml} paperMode />
                      </div>
                    }
                  />
                </div>
              )}
            </section>
          )}

          {/* Optional Publishing Settings & Scheduling Drawer */}
          {showSettings && (
            <section
              aria-label="Story publishing settings"
              className="p-5 rounded-2xl bg-[#121216] border border-[#222228] grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              <div>
                <label className="block font-mono text-[11px] text-[#71717A] mb-2">
                  URL Slug
                </label>
                <input
                  type="text"
                  placeholder="auto-generated-from-title"
                  {...register('slug', { required: 'Slug is required' })}
                  onInput={(e) =>
                    setValue('slug', slugTransform(e.currentTarget.value), {
                      shouldValidate: true,
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0A0A0C] border border-[#222228] focus:border-[#E85D3F] font-mono text-xs text-[#F4F4F5] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-[#71717A] mb-2">
                  Visibility
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label
                    className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      watchedStatus === 'active'
                        ? 'bg-[#22C55E]/12 border-[#22C55E]/45 text-[#F4F4F5]'
                        : 'bg-[#0A0A0C] border-[#222228] text-[#A1A1AA]'
                    }`}
                  >
                    <input
                      type="radio"
                      value="active"
                      {...register('status', { required: true })}
                      className="sr-only"
                    />
                    <span>Public</span>
                  </label>
                  <label
                    className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      watchedStatus === 'inactive'
                        ? 'bg-[#F59E0B]/12 border-[#F59E0B]/45 text-[#F4F4F5]'
                        : 'bg-[#0A0A0C] border-[#222228] text-[#A1A1AA]'
                    }`}
                  >
                    <input
                      type="radio"
                      value="inactive"
                      {...register('status', { required: true })}
                      className="sr-only"
                    />
                    <span>Draft Only</span>
                  </label>
                </div>
              </div>

              {!posts && (
                <div className="md:col-span-2 pt-3 border-t border-[#222228] flex flex-col sm:flex-row sm:items-end gap-3">
                  <div className="flex-1">
                    <label
                      htmlFor="schedule-time"
                      className="block font-mono text-[11px] text-[#71717A] mb-1.5"
                    >
                      Schedule Release (Optional)
                    </label>
                    <input
                      id="schedule-time"
                      type="datetime-local"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#0A0A0C] border border-[#222228] text-xs font-mono text-[#F4F4F5] focus:outline-none focus:border-[#E85D3F]"
                    />
                  </div>
                  <PixelPromptButton
                    icon={CalendarBlank}
                    disabled={isScheduling}
                    loadingLabel="Scheduling…"
                    successLabel="Scheduled"
                    onClick={schedulePostHandler}
                  >
                    Schedule Release
                  </PixelPromptButton>
                </div>
              )}
            </section>
          )}

          {previewMode ? (
            <div className="pt-4">
              {imagePreview && (
                <div className="w-full aspect-[21/9] rounded-xl overflow-hidden border border-[#222228] mb-8">
                  <img
                    src={imagePreview}
                    alt={watchedTitle || 'Cover preview'}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="font-mono text-xs text-[#71717A] mb-3 tabular-nums">
                Preview · {readMins} min read
              </div>
              <h1 className="font-serif-display text-4xl text-[#F4F4F5] mb-8">
                {watchedTitle || 'Untitled Story'}
              </h1>
              <SafeHTML
                htmlContent={watchedContent || '<p>Start writing to see your preview here.</p>'}
                enableCodeCopy={true}
              />
            </div>
          ) : (
            <>
              {/* 21:9 Drag-and-Drop Cover Image Uploader */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`relative w-full aspect-[21/9] rounded-2xl border overflow-hidden transition-colors ${
                  dragActive
                    ? 'border-[#E85D3F] bg-[#E85D3F]/8'
                    : 'border-[#222228] bg-[#121216] hover:border-[#32323C]'
                }`}
              >
                <input
                  type="file"
                  id="cover-image-input"
                  accept="image/png, image/jpg, image/jpeg, image/webp, image/gif"
                  {...register('image')}
                  onChange={(e) => {
                    handleImageChange(e);
                    register('image').onChange(e);
                  }}
                  className="hidden"
                />

                {imagePreview ? (
                  <div className="relative w-full h-full group">
                    <img
                      src={imagePreview}
                      alt="Story cover preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <label
                        htmlFor="cover-image-input"
                        className="px-3.5 py-2 rounded-lg bg-[#0A0A0C]/90 border border-[#32323C] text-xs font-medium text-[#F4F4F5] cursor-pointer hover:border-[#E85D3F]"
                      >
                        Replace Cover
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview(null);
                          setValue('image', null);
                        }}
                        className="px-3.5 py-2 rounded-lg bg-[#0A0A0C]/90 border border-[#32323C] text-xs font-medium text-[#EF4444]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="cover-image-input"
                    className="w-full h-full flex flex-col items-center justify-center gap-2 cursor-pointer px-4 text-center"
                  >
                    <ImageIcon size={24} className="text-[#71717A]" />
                    <span className="text-sm font-medium text-[#A1A1AA]">
                      Drop cover photography here or click to browse
                    </span>
                    <span className="font-mono text-[11px] text-[#71717A]">
                      21:9 editorial banner · PNG, JPG, WEBP up to 10MB
                    </span>
                  </label>
                )}
              </div>

              {/* Large Borderless Newsreader Title Input */}
              <div className="pb-3 border-b border-[#222228]">
                <input
                  type="text"
                  placeholder="Story title…"
                  aria-label="Story title"
                  {...register('title', { required: 'Title is required' })}
                  className="w-full bg-transparent border-0 font-serif-display text-3xl sm:text-[42px] font-medium text-[#F4F4F5] placeholder-[#71717A] focus:outline-none leading-[1.15]"
                />
                {errors.title && (
                  <p className="mt-1.5 text-xs text-[#EF4444]" role="alert">
                    {errors.title.message}
                  </p>
                )}
              </div>

              {/* Distraction-Free Editorial Body Composer */}
              <RTE
                name="content"
                control={control}
                defaultValue={getValues('content')}
              />
            </>
          )}
        </div>
      </form>
    </div>
  );
};

export default POSTS;