import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  Headphones,
  Loader2,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';
import { I18N } from '../i18n';
import { AppLanguage } from '../types';
import { formatAudioTime } from '../utils/formatters';
import { MediaThumbnail } from './MediaThumbnail';

interface PersistentMiniPlayerProps {
  lang: AppLanguage;
  hasStickyBannerAbove?: boolean;
}

export const PersistentMiniPlayer: React.FC<PersistentMiniPlayerProps> = ({
  lang,
  hasStickyBannerAbove = false,
}) => {
  const t = I18N[lang];
  const {
    queue,
    currentTrack,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    isLooping,
    isMuted,
    volume,
    isExpanded,
    setIsExpanded,
    playTrack,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    toggleLoop,
    toggleMute,
    setVolume,
    closePlayer,
  } = useAudioPlayer();

  if (!currentTrack) return null;

  const rawPct =
    Number.isFinite(duration) && duration > 0 && Number.isFinite(currentTime)
      ? (currentTime / duration) * 100
      : 0;
  const progressPct = Number.isFinite(rawPct) ? Math.min(100, Math.max(0, rawPct)) : 0;
  const bottomPositionClass = hasStickyBannerAbove
    ? 'bottom-[calc(8.25rem+env(safe-area-inset-bottom,0px))]'
    : 'bottom-[calc(4rem+env(safe-area-inset-bottom,0px))]';

  return (
    <>
      {/* Expandable Queue & Controls Drawer */}
      {isExpanded && (
        <div
          role="region"
          aria-label={t.queueLabel}
          className={`fixed left-0 right-0 z-[36] px-3 sm:px-6 pb-2 transition-all ${
            hasStickyBannerAbove
              ? 'bottom-[calc(12.375rem+env(safe-area-inset-bottom,0px))]'
              : 'bottom-[calc(8.125rem+env(safe-area-inset-bottom,0px))]'
          }`}
        >
          <div className="max-w-3xl mx-auto rounded-[20px] bg-white/85 dark:bg-[#121826]/85 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 shadow-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Headphones className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                  {t.queueLabel}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={toggleLoop}
                  aria-label={t.loopTrack}
                  aria-pressed={isLooping}
                  className={`min-h-[44px] min-w-[44px] px-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isLooping
                      ? 'bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.loopTrack}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  aria-label={t.close}
                  className="min-w-[44px] min-h-[44px] rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrubber & Volume Row */}
            <div className="px-4 py-3 space-y-2.5 border-b border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#0B0F19]/60">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 w-9 tabular-nums">
                  {formatAudioTime(currentTime)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration || 1}
                  step={0.1}
                  value={Math.min(currentTime, duration || 1)}
                  onChange={(e) => seekTo(Number(e.target.value))}
                  aria-label="Audio seek position"
                  className="flex-1 accent-emerald-500 h-1.5 cursor-pointer"
                />
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 w-9 text-end tabular-nums">
                  {formatAudioTime(duration)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                  className="min-w-[44px] min-h-[44px] -ms-2 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Volume"
                  className="w-28 accent-emerald-500 h-1.5 cursor-pointer"
                />
                <span className="ms-auto font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[55%]">
                  {currentTrack.resolution_or_duration}
                </span>
              </div>
            </div>

            {/* Track Queue List */}
            <div className="max-h-52 overflow-y-auto divide-y divide-slate-200/80 dark:divide-white/10">
              {queue.map((track) => {
                const active = track.id === currentTrack.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => playTrack(track)}
                    className={`w-full px-4 py-2.5 flex items-center gap-3 text-start transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-500/10'
                        : 'hover:bg-slate-100/70 dark:hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg overflow-hidden bg-slate-200 dark:bg-[#0B0F19] shrink-0 relative">
                      <MediaThumbnail src={track.thumbnail_url} alt={track.title} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs sm:text-sm font-semibold truncate ${
                          active
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {track.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {track.resolution_or_duration}
                      </p>
                    </div>
                    <span className="text-emerald-600 dark:text-emerald-400 shrink-0">
                      {active && isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Persistent Mini-Player Bar */}
      <aside
        aria-label={t.ambientAudioTitle}
        className={`fixed left-0 right-0 z-[35] h-16 bg-white/85 dark:bg-[#121826]/85 backdrop-blur-xl border-t border-slate-200/80 dark:border-white/10 shadow-lg transition-all ${bottomPositionClass}`}
      >
        {/* Top Progress Strip */}
        <div className="w-full h-0.5 bg-slate-200 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-[width] duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="max-w-7xl mx-auto h-[calc(100%-2px)] px-2.5 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          {/* Track Artwork & Metadata (tap to expand queue/controls) */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="min-w-0 flex-1 flex items-center gap-2.5 text-start cursor-pointer rounded-xl py-1 pe-2 hover:bg-slate-100/70 dark:hover:bg-white/[0.05] transition-colors"
          >
            <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-slate-900 border border-slate-200/85 dark:border-white/10 shrink-0">
              <MediaThumbnail
                src={currentTrack.thumbnail_url}
                alt={currentTrack.title}
              />
              {isPlaying && (
                <span className="absolute inset-0 bg-black/25 flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                {currentTrack.title}
              </p>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate tabular-nums">
                {isPlaying ? t.playingNow : t.pausedLabel} ·{' '}
                {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
              </p>
            </div>
            <ChevronUp
              className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                isExpanded ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Playback Controls */}
          <div className="flex items-center gap-0 sm:gap-1 shrink-0">
            <button
              type="button"
              onClick={playPrevious}
              aria-label={t.previousTrack}
              className="w-11 h-11 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? t.pauseTrack : t.playTrack}
              className="w-11 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-sm cursor-pointer"
            >
              {isBuffering ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ms-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={playNext}
              aria-label={t.nextTrack}
              className="w-11 h-11 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={closePlayer}
              aria-label={t.closePlayer}
              className="w-11 h-11 rounded-xl hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
