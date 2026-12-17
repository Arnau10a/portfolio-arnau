import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

const UNMUTE_EVENT = 'creative-video-unmute';

interface CreativeVideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  badge?: string;
  bottomBadge?: string;
  spotifyHud?: {
    artist: string;
    track: string;
  };
  hideBottomDock?: boolean;
  hasAudio?: boolean;
  variant?: 'player' | 'ambient';
  fit?: 'cover' | 'contain';
  className?: string;
  videoClassName?: string;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const CreativeVideoPlayer: React.FC<CreativeVideoPlayerProps> = ({
  src,
  poster,
  title,
  badge,
  bottomBadge,
  spotifyHud,
  hideBottomDock = false,
  hasAudio = false,
  variant = 'player',
  fit = 'cover',
  className = '',
  videoClassName = '',
}) => {
  const playerId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inlineVideoRef = useRef<HTMLVideoElement>(null);
  const lightboxVideoRef = useRef<HTMLVideoElement>(null);
  const scrubTrackRef = useRef<HTMLDivElement>(null);
  const lightboxScrubRef = useRef<HTMLDivElement>(null);

  const userPausedRef = useRef(false);
  const lightboxOpenRef = useRef(false);
  const isIntersectingRef = useRef(false);
  const resumeTimeRef = useRef(0);
  const touchHideTimerRef = useRef<number | null>(null);
  const centerFeedbackTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [touchReveal, setTouchReveal] = useState(false);
  const [centerFeedback, setCenterFeedback] = useState<'play' | 'pause' | null>(null);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lbPlaying, setLbPlaying] = useState(true);
  const [lbMuted, setLbMuted] = useState(!hasAudio);
  const [lbCurrentTime, setLbCurrentTime] = useState(0);
  const [lbDuration, setLbDuration] = useState(0);
  const [lbScrubbing, setLbScrubbing] = useState(false);

  const dispatchUnmute = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent(UNMUTE_EVENT, { detail: { id: playerId } })
    );
  }, [playerId]);

  // Listen for exclusive unmute across all player instances
  useEffect(() => {
    const handleGlobalUnmute = (event: Event) => {
      const detail = (event as CustomEvent<{ id?: string }>).detail;
      if (detail?.id === playerId) return;

      const inlineEl = inlineVideoRef.current;
      if (inlineEl && !inlineEl.muted) {
        inlineEl.muted = true;
      }
      setIsMuted(true);

      const lbEl = lightboxVideoRef.current;
      if (lbEl && !lbEl.muted) {
        lbEl.muted = true;
      }
      setLbMuted(true);
    };

    window.addEventListener(UNMUTE_EVENT, handleGlobalUnmute);
    return () => window.removeEventListener(UNMUTE_EVENT, handleGlobalUnmute);
  }, [playerId]);

  // Viewport-aware autoplay
  useEffect(() => {
    const container = containerRef.current;
    const video = inlineVideoRef.current;
    if (!container || !video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersectingRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          if (!userPausedRef.current && !lightboxOpenRef.current) {
            video.play().catch(() => {});
          }
        } else {
          video.pause();
        }
      },
      { rootMargin: '200px', threshold: 0.15 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (touchHideTimerRef.current !== null) {
        window.clearTimeout(touchHideTimerRef.current);
      }
      if (centerFeedbackTimerRef.current !== null) {
        window.clearTimeout(centerFeedbackTimerRef.current);
      }
    };
  }, []);

  const flashCenterFeedback = useCallback((kind: 'play' | 'pause') => {
    setCenterFeedback(kind);
    if (centerFeedbackTimerRef.current !== null) {
      window.clearTimeout(centerFeedbackTimerRef.current);
    }
    centerFeedbackTimerRef.current = window.setTimeout(() => {
      setCenterFeedback(null);
    }, 450);
  }, []);

  const revealTouchControls = useCallback(() => {
    setTouchReveal(true);
    if (touchHideTimerRef.current !== null) {
      window.clearTimeout(touchHideTimerRef.current);
    }
    touchHideTimerRef.current = window.setTimeout(() => {
      setTouchReveal(false);
    }, 3000);
  }, []);

  const toggleInlinePlay = useCallback(
    (showFeedback = false) => {
      const video = inlineVideoRef.current;
      if (!video) return;

      if (video.paused) {
        userPausedRef.current = false;
        video.play().catch(() => {});
        if (showFeedback) flashCenterFeedback('play');
      } else {
        userPausedRef.current = true;
        video.pause();
        if (showFeedback) flashCenterFeedback('pause');
      }
    },
    [flashCenterFeedback]
  );

  const toggleInlineMute = useCallback(() => {
    const video = inlineVideoRef.current;
    if (!video || !hasAudio) return;

    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) {
      dispatchUnmute();
      if (video.paused) {
        userPausedRef.current = false;
        video.play().catch(() => {});
      }
    }
  }, [dispatchUnmute, hasAudio]);

  const seekInlineToFraction = useCallback((fraction: number) => {
    const video = inlineVideoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const clamped = Math.max(0, Math.min(1, fraction));
    const nextTime = clamped * video.duration;
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  }, []);

  const computeFractionFromPointer = (
    clientX: number,
    trackEl: HTMLDivElement | null
  ) => {
    if (!trackEl) return 0;
    const rect = trackEl.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  const handleInlineScrubDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsScrubbing(true);
    seekInlineToFraction(
      computeFractionFromPointer(e.clientX, scrubTrackRef.current)
    );
  };

  const handleInlineScrubMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    e.stopPropagation();
    seekInlineToFraction(
      computeFractionFromPointer(e.clientX, scrubTrackRef.current)
    );
  };

  const handleInlineScrubUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsScrubbing(false);
  };

  const handleInlineSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const video = inlineVideoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.key === 'ArrowRight' ? 5 : -5;
      const next = Math.max(0, Math.min(video.duration, video.currentTime + delta));
      video.currentTime = next;
      setCurrentTime(next);
    }
  };

  // Cinema Lightbox open / close
  const openLightbox = useCallback(() => {
    const inlineEl = inlineVideoRef.current;
    const startAt = inlineEl ? inlineEl.currentTime : 0;
    if (inlineEl) {
      inlineEl.pause();
      if (!inlineEl.muted) {
        inlineEl.muted = true;
        setIsMuted(true);
      }
    }
    resumeTimeRef.current = startAt;
    lightboxOpenRef.current = true;
    setLbCurrentTime(startAt);
    setLbDuration(inlineEl && Number.isFinite(inlineEl.duration) ? inlineEl.duration : duration);
    setLbMuted(!hasAudio);
    setLbPlaying(true);
    setLightboxOpen(true);
    if (hasAudio) {
      dispatchUnmute();
    }
  }, [dispatchUnmute, duration, hasAudio]);

  const closeLightbox = useCallback(() => {
    const lbEl = lightboxVideoRef.current;
    const inlineEl = inlineVideoRef.current;
    const syncTime = lbEl ? lbEl.currentTime : resumeTimeRef.current;

    if (lbEl) {
      lbEl.pause();
    }
    lightboxOpenRef.current = false;
    setLightboxOpen(false);

    if (inlineEl) {
      if (Number.isFinite(syncTime)) {
        inlineEl.currentTime = syncTime;
        setCurrentTime(syncTime);
      }
      if (!userPausedRef.current && isIntersectingRef.current) {
        inlineEl.play().catch(() => {});
      }
    }
  }, []);

  const toggleLbPlay = useCallback(() => {
    const lbEl = lightboxVideoRef.current;
    if (!lbEl) return;
    if (lbEl.paused) {
      lbEl.play().catch(() => {});
    } else {
      lbEl.pause();
    }
  }, []);

  const toggleLbMute = useCallback(() => {
    const lbEl = lightboxVideoRef.current;
    if (!lbEl || !hasAudio) return;
    const nextMuted = !lbEl.muted;
    lbEl.muted = nextMuted;
    setLbMuted(nextMuted);
    if (!nextMuted) {
      dispatchUnmute();
    }
  }, [dispatchUnmute, hasAudio]);

  const seekLbToFraction = useCallback((fraction: number) => {
    const lbEl = lightboxVideoRef.current;
    if (!lbEl || !Number.isFinite(lbEl.duration) || lbEl.duration <= 0) return;
    const clamped = Math.max(0, Math.min(1, fraction));
    const next = clamped * lbEl.duration;
    lbEl.currentTime = next;
    setLbCurrentTime(next);
  }, []);

  const handleLbScrubDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setLbScrubbing(true);
    seekLbToFraction(
      computeFractionFromPointer(e.clientX, lightboxScrubRef.current)
    );
  };

  const handleLbScrubMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!lbScrubbing) return;
    e.stopPropagation();
    seekLbToFraction(
      computeFractionFromPointer(e.clientX, lightboxScrubRef.current)
    );
  };

  const handleLbScrubUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!lbScrubbing) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setLbScrubbing(false);
  };

  // Manage body overflow, initial sync & keyboard shortcuts while lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const lbEl = lightboxVideoRef.current;
    if (lbEl) {
      lbEl.muted = !hasAudio;
      if (Number.isFinite(resumeTimeRef.current) && resumeTimeRef.current > 0) {
        try {
          lbEl.currentTime = resumeTimeRef.current;
        } catch {
          // Will sync on loadedmetadata if metadata wasn't ready yet
        }
      }
      lbEl.play().catch(() => {});
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === ' ') {
        e.preventDefault();
        toggleLbPlay();
      } else if ((e.key === 'm' || e.key === 'M') && hasAudio) {
        e.preventDefault();
        toggleLbMute();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const video = lightboxVideoRef.current;
        if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
        e.preventDefault();
        const delta = e.key === 'ArrowRight' ? 5 : -5;
        const next = Math.max(0, Math.min(video.duration, video.currentTime + delta));
        video.currentTime = next;
        setLbCurrentTime(next);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [closeLightbox, hasAudio, lightboxOpen, toggleLbMute, toggleLbPlay]);

  const progressPct =
    Number.isFinite(duration) && duration > 0
      ? Math.min(100, Math.max(0, (currentTime / duration) * 100))
      : 0;

  const lbProgressPct =
    Number.isFinite(lbDuration) && lbDuration > 0
      ? Math.min(100, Math.max(0, (lbCurrentTime / lbDuration) * 100))
      : 0;

  const dockVisible = !isPlaying || isScrubbing || touchReveal;

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (variant === 'player') {
      if (e.detail === 0) {
        toggleInlinePlay(true);
        return;
      }
      // On touch devices, first reveal controls cleanly if hidden, and toggle playback
      revealTouchControls();
      toggleInlinePlay(true);
    } else {
      openLightbox();
    }
  };

  return (
    <>
      <div
        ref={containerRef}
        onClick={handleContainerClick}
        className={`group relative overflow-hidden bg-black select-none ${
          variant === 'player' ? 'cursor-pointer' : 'cursor-pointer'
        } ${className}`}
      >
        <video
          ref={inlineVideoRef}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={title || badge || 'Creative 3D video loop'}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d)) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            if (!isScrubbing) setCurrentTime(e.currentTarget.currentTime);
          }}
          className={`h-full w-full ${
            fit === 'contain' ? 'object-contain' : 'object-cover'
          } ${videoClassName}`}
        />

        {/* Top overlay bar (flex avoids overlap between badge and right action pills) */}
        {(badge || hasAudio || variant === 'ambient') && (
          <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
            {badge ? (
              <span className="min-w-0 truncate rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white/90 backdrop-blur-md">
                {badge}
              </span>
            ) : (
              <span />
            )}

            <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
              {hasAudio && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleInlineMute();
                  }}
                  aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
                  title={isMuted ? 'Enable audio' : 'Mute audio'}
                  className={
                    isMuted
                      ? 'flex h-7 items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 text-[10px] font-medium uppercase tracking-[0.12em] text-white/85 backdrop-blur-md transition hover:bg-white/20 cursor-pointer'
                      : 'flex h-7 items-center gap-1.5 rounded-full border border-white/30 bg-white px-2.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#0C1016] shadow-sm transition hover:bg-white/90 cursor-pointer'
                  }
                >
                  {isMuted ? (
                    <VolumeX size={12} />
                  ) : (
                    <>
                      <Volume2 size={12} />
                      <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
                        <span className="eq-bar-1 h-full w-[2px] rounded-full bg-[#0C1016]" />
                        <span className="eq-bar-2 h-full w-[2px] rounded-full bg-[#0C1016]" />
                        <span className="eq-bar-3 h-full w-[2px] rounded-full bg-[#0C1016]" />
                      </span>
                    </>
                  )}
                </button>
              )}

              {variant === 'ambient' && (
                <div className="flex items-center gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleInlinePlay(false);
                    }}
                    aria-label={isPlaying ? 'Pause loop' : 'Play loop'}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white/90 backdrop-blur-md transition hover:bg-white/20 cursor-pointer"
                  >
                    {isPlaying ? <Pause size={11} /> : <Play size={11} className="translate-x-[0.5px]" />}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openLightbox();
                    }}
                    aria-label="Open cinema preview"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white/90 backdrop-blur-md transition hover:bg-white/20 cursor-pointer"
                  >
                    <Maximize2 size={11} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Spotify Canvas Now-Playing HUD overlay */}
        {spotifyHud && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3.5 pt-14 pb-3 text-white transition-opacity duration-200 ${
              variant === 'player' && !hideBottomDock
                ? dockVisible
                  ? 'opacity-0'
                  : 'opacity-100 group-hover:opacity-0 group-focus-within:opacity-0'
                : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold leading-tight tracking-tight text-white">
                  {spotifyHud.track}
                </p>
                <p className="mt-0.5 truncate text-[11px] font-normal text-white/70">
                  {spotifyHud.artist}
                </p>
              </div>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1ED760] text-[#0C1016]">
                <Check size={12} strokeWidth={3} />
              </span>
            </div>

            <div className="mt-2.5">
              <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/25">
                <div
                  className="h-full rounded-full bg-white transition-[width] duration-150"
                  style={{ width: `${Math.max(12, progressPct)}%` }}
                />
              </div>
              <div className="mt-1 flex justify-between text-[9px] font-medium tabular-nums text-white/60">
                <span>{formatTime(currentTime)}</span>
                <span>{duration > 0 ? formatTime(duration) : '0:08'}</span>
              </div>
            </div>

            <div className="mt-1.5 flex items-center justify-between text-white/85">
              <Shuffle size={12} className="text-[#1ED760]" />
              <SkipBack size={14} className="fill-white/85" />
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0C1016] shadow-sm">
                {isPlaying ? (
                  <Pause size={13} className="fill-[#0C1016]" />
                ) : (
                  <Play size={13} className="translate-x-[0.5px] fill-[#0C1016]" />
                )}
              </span>
              <SkipForward size={14} className="fill-white/85" />
              <Repeat size={12} className="text-white/65" />
            </div>
          </div>
        )}

        {/* Bottom-left badge (for 3D alpha logo cards) */}
        {bottomBadge && (
          <span className="pointer-events-none absolute bottom-3 left-3 z-10 max-w-[calc(100%-1.5rem)] truncate rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white/85 backdrop-blur-md">
            {bottomBadge}
          </span>
        )}

        {/* Brief center feedback icon on click play/pause */}
        {centerFeedback && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-md shadow-lg">
              {centerFeedback === 'play' ? (
                <Play size={18} className="translate-x-[1px]" />
              ) : (
                <Pause size={18} />
              )}
            </div>
          </div>
        )}

        {/* Full floating glass control dock for variant="player" */}
        {variant === 'player' && !hideBottomDock && (
          <>
            {/* Minimal hairline progress bar visible in idle state */}
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2px] bg-white/15 transition-opacity duration-200 ${
                dockVisible ? 'opacity-0' : 'opacity-100 group-hover:opacity-0 group-focus-within:opacity-0'
              }`}
            >
              <div
                className="h-full bg-white/85 transition-[width] duration-75"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Hover / pause / touch-revealed bottom dock */}
            <div
              onClick={(e) => e.stopPropagation()}
              className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-2.5 pt-8 pb-2.5 transition-opacity duration-200 ${
                dockVisible
                  ? 'opacity-100'
                  : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
              }`}
            >
              <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0C1016]/80 px-2 py-1.5 text-white shadow-lg backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => toggleInlinePlay(false)}
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause size={12} />
                  ) : (
                    <Play size={12} className="translate-x-[0.5px]" />
                  )}
                </button>

                <div
                  ref={scrubTrackRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Seek video"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(duration || 0)}
                  aria-valuenow={Math.round(currentTime)}
                  onPointerDown={handleInlineScrubDown}
                  onPointerMove={handleInlineScrubMove}
                  onPointerUp={handleInlineScrubUp}
                  onPointerCancel={handleInlineScrubUp}
                  onKeyDown={handleInlineSliderKeyDown}
                  className="group/scrub relative flex min-w-[44px] flex-1 cursor-pointer items-center py-2 touch-none"
                >
                  <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-white"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div
                    className="pointer-events-none absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 shadow-sm transition-opacity group-hover/scrub:opacity-100"
                    style={{ left: `${progressPct}%` }}
                  />
                </div>

                <span className="shrink-0 tabular-nums text-[10px] font-medium text-white/80 px-0.5">
                  {formatTime(currentTime)}
                  <span className="hidden xl:inline text-white/45">
                    {' '}
                    / {formatTime(duration)}
                  </span>
                </span>

                {hasAudio && (
                  <button
                    type="button"
                    onClick={toggleInlineMute}
                    aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white cursor-pointer"
                  >
                    {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                  </button>
                )}

                <button
                  type="button"
                  onClick={openLightbox}
                  aria-label="Open cinema preview"
                  title="Expand player"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white cursor-pointer"
                >
                  <Maximize2 size={12} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Cinema Lightbox Portal */}
      {lightboxOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={title || badge || 'Video preview'}
            onClick={closeLightbox}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0C1016]/95 p-4 backdrop-blur-xl sm:p-8"
          >
            {/* Top header bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mb-4 flex w-full max-w-5xl items-center justify-between gap-4"
            >
              <div className="min-w-0">
                {(title || badge) && (
                  <p className="truncate text-xs font-medium uppercase tracking-[0.14em] text-white/80 sm:text-sm">
                    {title || badge}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close cinema preview"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Video viewport */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                toggleLbPlay();
              }}
              className="relative flex max-h-[75vh] max-w-[92vw] items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl sm:rounded-3xl cursor-pointer"
            >
              <video
                ref={lightboxVideoRef}
                src={src}
                poster={poster}
                loop
                playsInline
                muted={lbMuted}
                onPlay={() => setLbPlaying(true)}
                onPause={() => setLbPlaying(false)}
                onLoadedMetadata={(e) => {
                  const vid = e.currentTarget;
                  if (Number.isFinite(vid.duration)) setLbDuration(vid.duration);
                  if (
                    Number.isFinite(resumeTimeRef.current) &&
                    resumeTimeRef.current > 0
                  ) {
                    vid.currentTime = resumeTimeRef.current;
                  }
                }}
                onTimeUpdate={(e) => {
                  if (!lbScrubbing) setLbCurrentTime(e.currentTarget.currentTime);
                }}
                className={`max-h-[75vh] max-w-[92vw] w-auto h-auto ${
                  fit === 'contain' ? 'object-contain' : 'object-contain'
                }`}
              />
            </div>

            {/* Bottom lightbox control dock */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-4 flex w-full max-w-xl flex-col items-center gap-2"
            >
              <div className="flex w-full items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-2 text-white shadow-xl backdrop-blur-md">
                <button
                  type="button"
                  onClick={toggleLbPlay}
                  aria-label={lbPlaying ? 'Pause video' : 'Play video'}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 cursor-pointer"
                >
                  {lbPlaying ? (
                    <Pause size={14} />
                  ) : (
                    <Play size={14} className="translate-x-[0.5px]" />
                  )}
                </button>

                <div
                  ref={lightboxScrubRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Seek cinema video"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(lbDuration || 0)}
                  aria-valuenow={Math.round(lbCurrentTime)}
                  onPointerDown={handleLbScrubDown}
                  onPointerMove={handleLbScrubMove}
                  onPointerUp={handleLbScrubUp}
                  onPointerCancel={handleLbScrubUp}
                  className="group/lbscrub relative flex min-w-[80px] flex-1 cursor-pointer items-center py-2 touch-none"
                >
                  <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-white"
                      style={{ width: `${lbProgressPct}%` }}
                    />
                  </div>
                  <div
                    className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-sm transition-transform group-hover/lbscrub:scale-110"
                    style={{ left: `${lbProgressPct}%` }}
                  />
                </div>

                <span className="shrink-0 tabular-nums text-xs font-medium text-white/85 px-1">
                  {formatTime(lbCurrentTime)}
                  <span className="text-white/45"> / {formatTime(lbDuration)}</span>
                </span>

                {hasAudio && (
                  <button
                    type="button"
                    onClick={toggleLbMute}
                    aria-label={lbMuted ? 'Unmute audio' : 'Mute audio'}
                    className={
                      lbMuted
                        ? 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white cursor-pointer'
                        : 'flex h-8 items-center gap-1.5 rounded-full bg-white px-2.5 text-[#0C1016] transition hover:bg-white/90 cursor-pointer'
                    }
                  >
                    {lbMuted ? (
                      <VolumeX size={14} />
                    ) : (
                      <>
                        <Volume2 size={14} />
                        <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
                          <span className="eq-bar-1 h-full w-[2px] rounded-full bg-[#0C1016]" />
                          <span className="eq-bar-2 h-full w-[2px] rounded-full bg-[#0C1016]" />
                          <span className="eq-bar-3 h-full w-[2px] rounded-full bg-[#0C1016]" />
                        </span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <p className="hidden sm:block text-[10px] font-medium uppercase tracking-[0.14em] text-white/40">
                Space Play/Pause{hasAudio ? ' · M Sound' : ''} · ←/→ Seek · Esc Close
              </p>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
