import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AppLanguage, MediaItem } from '../types';
import { formatPublishedDate, parseYouTubeEmbedUrl } from '../utils/formatters';
import { pickLangText } from '../utils/localize';
import { sanitizeUrl } from '../utils/sanitize';
import { MediaThumbnail } from './MediaThumbnail';

interface MediaLightboxModalProps {
  item: MediaItem;
  onClose: () => void;
  lang?: AppLanguage;
}

export const MediaLightboxModal: React.FC<MediaLightboxModalProps> = ({
  item,
  onClose,
  lang = 'en',
}) => {
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    setVideoError(false);
  }, [item.id, item.file_url]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const safeFileUrl = sanitizeUrl(item.file_url, { allowDataImage: true, allowBlob: true });
  const ytUrl = item.type === 'video' ? parseYouTubeEmbedUrl(safeFileUrl) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className="fixed inset-0 z-[80] flex flex-col bg-black/95 text-slate-100 protected-surface pt-safe pb-safe"
    >
      <div className="h-14 sm:h-16 px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <h2 className="font-display font-semibold text-sm sm:text-base text-white truncate">
            {item.title}
          </h2>
          <p className="text-xs text-slate-400 font-mono truncate">
            {item.resolution_or_duration} · {formatPublishedDate(item.created_at, lang)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close media viewer"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 overflow-auto">
        {item.type === 'photo' ? (
          <div className="max-w-5xl max-h-dvh-media rounded-2xl overflow-hidden shadow-2xl">
            <MediaThumbnail
              src={safeFileUrl}
              alt={item.title}
              kind="media"
              className="max-h-dvh-media w-auto object-contain"
            />
          </div>
        ) : ytUrl ? (
          <div className="w-full max-w-4xl aspect-video rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
            <iframe
              src={ytUrl}
              title={item.title}
              className="w-full h-full"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : safeFileUrl && !videoError ? (
          <div className="w-full max-w-4xl rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
            <video
              src={safeFileUrl}
              poster={sanitizeUrl(item.poster_url || item.thumbnail_url, { allowDataImage: true })}
              controls
              autoPlay
              playsInline
              controlsList="nodownload"
              disablePictureInPicture
              onError={() => setVideoError(true)}
              className="w-full max-h-dvh-media bg-black"
            />
          </div>
        ) : (
          <div className="w-full max-w-lg rounded-2xl bg-[#121826] border border-white/10 p-6 text-center space-y-2">
            <p className="text-sm font-semibold text-white">
              {pickLangText(
                lang,
                'Media stream cannot be played on this browser',
                'ሚዲያውን በዚህ አሳሽ ማጫወት አልተቻለም',
                'تعذر تشغيل هذا الوسيط في هذا المتصفح',
                'Miidiyaan kun biraawzarii kana irratti taphachuu hin dandeenye',
                'እዚ ሚድያ ኣብዚ መርበብ ሓበሬታ ክጻወት ኣይከኣለን'
              )}
            </p>
            <p className="text-xs text-slate-400">
              {pickLangText(
                lang,
                'This codec or source may require a newer browser or direct network access.',
                'ይህ ፋይል በአሮጌ ሞባይል አሳሽ የማይደገፍ ፎርማት ሊሆን ይችላል።',
                'قد يتطلب هذا التنسيق أو المصدر متصفحاً أحدث أو اتصالاً مباشراً بالشبكة.',
                'Koodekiin ykn maddi kun biraawzarii haaraa ykn interneeta kallattii barbaaduu danda’a.',
                'እዚ ፎርማት ሓድሽ መርበብ ሓበሬታ ወይ ቀጥታዊ ኢንተርነት ክሓትት ይኽእል እዩ።'
              )}
            </p>
          </div>
        )}
        <p className="mt-4 max-w-2xl text-center text-sm text-slate-300 leading-relaxed">
          {item.caption}
        </p>
      </div>
    </div>
  );
};

