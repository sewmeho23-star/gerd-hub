import React, { useEffect, useState } from 'react';
import { Eye, Image as ImageIcon, WifiOff } from 'lucide-react';
import { useDataSaver } from '../services/dataSaver';
import { sanitizeUrl } from '../utils/sanitize';

interface MediaThumbnailProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  forceLoad?: boolean;
}

export const MediaThumbnail: React.FC<MediaThumbnailProps> = ({
  src,
  alt,
  className = '',
  width = 1280,
  height = 720,
  forceLoad = false,
}) => {
  const [dataSaverEnabled] = useDataSaver();
  const [userLoaded, setUserLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeUrl(src, { allowBlob: true });

  const shouldBlockImage = dataSaverEnabled && !forceLoad && !userLoaded;

  useEffect(() => {
    setFailed(false);
    setUserLoaded(false);
  }, [safeSrc]);

  if (shouldBlockImage) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setUserLoaded(true);
        }}
        title="Data Saver Active: Tap to load image"
        aria-label={`Data Saver Active: Tap to load ${alt}`}
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-200/90 to-slate-300/80 dark:from-[#101623] dark:to-[#182030] text-slate-600 dark:text-slate-300 p-2 text-center group cursor-pointer transition-colors hover:bg-slate-300/60 dark:hover:bg-[#1E293B] ${className}`}
      >
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold mb-1 group-hover:scale-105 transition-transform">
          <WifiOff className="w-3 h-3 text-emerald-500 shrink-0" />
          <span>Data Saver</span>
        </div>
        <div className="flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
          <Eye className="w-3 h-3 shrink-0" />
          <span>Tap to load</span>
        </div>
      </button>
    );
  }

  if (!safeSrc || failed) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 dark:from-[#121826] dark:to-[#1A2234] text-slate-400 dark:text-slate-500 p-3 text-center ${className}`}
      >
        <ImageIcon className="w-6 h-6 mb-1.5 opacity-70" />
        <span className="text-[11px] font-medium line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
