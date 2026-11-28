import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { MediaItem } from '../types';
import { sanitizeUrl } from '../utils/sanitize';

interface AudioPlayerContextValue {
  queue: MediaItem[];
  currentTrack: MediaItem | null;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  isLooping: boolean;
  isMuted: boolean;
  volume: number;
  isExpanded: boolean;
  setIsExpanded: (expanded: boolean) => void;
  playTrack: (track: MediaItem) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seekTo: (seconds: number) => void;
  toggleLoop: () => void;
  toggleMute: () => void;
  setVolume: (val: number) => void;
  closePlayer: () => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

export const AudioPlayerProvider: React.FC<{
  tracks: MediaItem[];
  children: React.ReactNode;
}> = ({ tracks, children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const queue = useMemo(() => tracks.filter((t) => t.type === 'audio'), [tracks]);

  const [currentTrack, setCurrentTrack] = useState<MediaItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLooping, setIsLooping] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.85);
  const [isExpanded, setIsExpanded] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const playNextRef = useRef<() => void>(() => {});
  const playPreviousRef = useRef<() => void>(() => {});

  const startAudioElement = useCallback(
    (track: MediaItem) => {
      const audio = audioRef.current;
      if (!audio) return;
      const safeUrl = sanitizeUrl(track.file_url, { allowBlob: true });
      if (!safeUrl) {
        setIsPlaying(false);
        setIsBuffering(false);
        setPlaybackError('Invalid or unsupported audio stream URL.');
        return;
      }
      setPlaybackError(null);
      try {
        const resolvedHref = new URL(safeUrl, window.location.origin).href;
        if (audio.src !== resolvedHref) {
          audio.src = safeUrl;
          audio.load();
        }
      } catch {
        audio.src = safeUrl;
        audio.load();
      }
      audio.loop = isLooping;
      audio.volume = isMuted ? 0 : volume;
      setIsBuffering(true);
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsBuffering(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setIsBuffering(false);
        });
    },
    [isLooping, isMuted, volume]
  );

  const playTrack = useCallback(
    (track: MediaItem) => {
      if (currentTrack?.id === track.id) {
        const audio = audioRef.current;
        if (!audio) return;
        if (audio.paused) {
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        } else {
          audio.pause();
          setIsPlaying(false);
        }
        return;
      }

      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(0);
      startAudioElement(track);
    },
    [currentTrack, startAudioElement]
  );

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentTrack]);

  const playNext = useCallback(() => {
    if (queue.length === 0) return;
    const idx = currentTrack ? queue.findIndex((t) => t.id === currentTrack.id) : -1;
    const nextTrack = queue[(idx + 1) % queue.length];
    if (nextTrack) {
      setCurrentTrack(nextTrack);
      setCurrentTime(0);
      setDuration(0);
      startAudioElement(nextTrack);
    }
  }, [queue, currentTrack, startAudioElement]);

  const playPrevious = useCallback(() => {
    if (queue.length === 0) return;
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const idx = currentTrack ? queue.findIndex((t) => t.id === currentTrack.id) : 0;
    const prevTrack = queue[(idx - 1 + queue.length) % queue.length];
    if (prevTrack) {
      setCurrentTrack(prevTrack);
      setCurrentTime(0);
      setDuration(0);
      startAudioElement(prevTrack);
    }
  }, [queue, currentTrack, startAudioElement]);

  useEffect(() => {
    playNextRef.current = playNext;
    playPreviousRef.current = playPrevious;
  }, [playNext, playPrevious]);

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    const maxDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : seconds;
    const clamped = Math.max(0, Math.min(seconds, maxDur));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const toggleLoop = useCallback(() => {
    setIsLooping((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.loop = next;
      return next;
    });
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.volume = next ? 0 : volume;
      }
      return next;
    });
  }, [volume]);

  const setVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
    setIsMuted(clamped === 0);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  const closePlayer = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setCurrentTrack(null);
    setIsPlaying(false);
    setIsBuffering(false);
    setCurrentTime(0);
    setDuration(0);
    setIsExpanded(false);
  }, []);

  // Media Session API integration for background PWA lock-screen controls
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentTrack) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: 'Gerd Hub Ambient Audio',
        album: 'Gerd Hub Media',
        artwork: currentTrack.thumbnail_url
          ? [{ src: currentTrack.thumbnail_url, sizes: '512x512' }]
          : [],
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => {
        audioRef.current?.play().then(() => setIsPlaying(true)).catch(() => {});
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        audioRef.current?.pause();
        setIsPlaying(false);
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => playNextRef.current());
      navigator.mediaSession.setActionHandler('previoustrack', () => playPreviousRef.current());
    } catch {
      // Ignore MediaSession errors on unsupported browsers
    }
  }, [currentTrack, isPlaying]);

  return (
    <AudioPlayerContext.Provider
      value={{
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
      }}
    >
      {children}
      <audio
        ref={audioRef}
        preload="metadata"
        loop={isLooping}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          setCurrentTime(Number.isFinite(t) ? t : 0);
        }}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          setDuration(Number.isFinite(d) && d > 0 ? d : 0);
          setIsBuffering(false);
          setPlaybackError(null);
        }}
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => setIsBuffering(false)}
        onPlay={() => {
          setIsPlaying(true);
          setPlaybackError(null);
        }}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setIsBuffering(false);
          setPlaybackError('Audio stream unavailable on this browser.');
        }}
        onEnded={() => {
          if (!isLooping) playNextRef.current();
        }}
      />
      {playbackError ? <span className="sr-only">{playbackError}</span> : null}
    </AudioPlayerContext.Provider>
  );
};

export function useAudioPlayer(): AudioPlayerContextValue {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudioPlayer must be used within AudioPlayerProvider');
  }
  return ctx;
}
