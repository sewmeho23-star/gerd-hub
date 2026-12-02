import React, { useEffect, useState } from 'react';
import {
  Loader2,
  MessageCircle,
  MessageSquare,
  Send,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { pickLangText } from '../utils/localize';
import {
  deleteResourceComment,
  fetchResourceComments,
  likeResourceComment,
  postResourceComment,
  ResourceComment,
} from '../services/commentsService';
import { AppLanguage } from '../types';
import { formatPublishedDate } from '../utils/formatters';
import { sanitizeTelegramHandle } from '../utils/sanitize';

interface CommunityCommentsSectionProps {
  resourceId: string;
  resourceTitle: string;
  resourceType: 'news' | 'app' | 'book';
  lang: AppLanguage;
  isAdmin?: boolean;
  allowComments?: boolean;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}

export const CommunityCommentsSection: React.FC<CommunityCommentsSectionProps> = ({
  resourceId,
  resourceType,
  lang,
  isAdmin = false,
  allowComments = true,
  onToast,
}) => {
  const [comments, setComments] = useState<ResourceComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Form fields
  const [authorName, setAuthorName] = useState('');
  const [telegramHandle, setTelegramHandle] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchResourceComments(resourceId, resourceType).then((items) => {
      if (mounted) {
        setComments(items);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, [resourceId, resourceType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmitting(true);
    try {
      const created = await postResourceComment({
        resource_id: resourceId,
        resource_type: resourceType,
        author_name: authorName.trim() || 'Anonymous Reader',
        telegram_handle: telegramHandle.trim() || undefined,
        comment_text: commentText.trim(),
      });

      setComments((prev) => [created, ...prev]);
      setCommentText('');
      setShowForm(false);
      onToast(
        pickLangText(
          lang,
          'Comment posted successfully!',
          'አስተያየትዎ ተልኳል! እናመሰግናለን።',
          'تم نشر تعليقك بنجاح! شكراً لك.',
          'Yaadni keessan milkaa’inaan maxxanfameera! Galatoomaa.',
          'ርኢቶኹም ብዓወት ተለጢፉ! የቐንየልና።'
        ),
        'success'
      );
    } catch {
      onToast(
        pickLangText(
          lang,
          'Failed to post comment',
          'አስተያየቱን መላክ አልተቻለም',
          'تعذر إرسال التعليق',
          'Yaada erguun hin milkoofne',
          'ርኢቶ ምልኣኽ ኣይተኻእለን'
        ),
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (cId: string) => {
    if (likedIds.has(cId)) return;
    setLikedIds((prev) => new Set(prev).add(cId));
    try {
      const nextCount = await likeResourceComment(cId);
      setComments((prev) =>
        prev.map((c) => (c.id === cId ? { ...c, likes_count: nextCount } : c))
      );
    } catch {
      // Keep UI resilient if remote like increment fails
    }
  };

  const handleDelete = async (cId: string) => {
    try {
      await deleteResourceComment(cId);
      setComments((prev) => prev.filter((c) => c.id !== cId));
      onToast(
        pickLangText(lang, 'Comment deleted', 'አስተያየቱ ተሰርዟል', 'تم حذف التعليق', 'Yaadni haqameera', 'ርኢቶ ተሰሪዙ'),
        'info'
      );
    } catch (err) {
      onToast(
        err instanceof Error
          ? err.message
          : pickLangText(
              lang,
              'Unable to delete comment',
              'አስተያየቱን መሰረዝ አልተቻለም',
              'تعذر حذف التعليق',
              'Yaada haquun hin danda’amne',
              'ርኢቶ ምስራዝ ኣይተኻእለን'
            ),
        'error'
      );
    }
  };

  return (
    <section
      aria-label="Community comments and questions"
      className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-7 space-y-5 shadow-xs"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4" />
            </span>
            <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-50">
              {pickLangText(
                lang,
                'Community Discussion & Q&A',
                'የማህበረሰብ አስተያየት እና ጥያቄዎች',
                'مناقشات المجتمع والأسئلة والأجوبة',
                'Marii Hawaasaa fi Gaaffii fi Deebii',
                'ዘተ ማሕበረሰብን ሕቶን መልስን'
              )}
            </h3>
            <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300">
              {comments.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {pickLangText(
              lang,
              'Ask questions, share recommendations, or review this resource with the community',
              'ጥያቄዎን ይጠይቁ፣ አስተያየትዎን ያጋሩ ወይም ሌሎች ተጠቃሚዎችን ያግዙ',
              'اطرح أسئلتك، شارك توصياتك، أو قيّم هذا المحتوى مع المجتمع',
              'Gaaffii gaafadhaa, yaada qoodaa ykn qabeenya kana hawaasa waliin madaalaa',
              'ሕቶታት ሕተቱ፣ ሓሳባትኩም ኣካፍሉ ወይ ነዚ ትሕዝቶ ምስ ማሕበረሰብ ገምግሙ'
            )}
          </p>
        </div>

        {allowComments && (
          <button
            type="button"
            onClick={() => setShowForm((p) => !p)}
            className="min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto shrink-0 shadow-xs"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>
              {showForm
                ? pickLangText(lang, 'Close', 'ዝጋ', 'إغلاق', 'Cufi', 'ዕጾ')
                : pickLangText(
                    lang,
                    'Leave Comment / Question',
                    'አስተያየት ይጻፉ',
                    'أضف تعليقاً أو سؤالاً',
                    'Yaada / Gaaffii Barreessi',
                    'ርኢቶ / ሕቶ ጽሓፍ'
                  )}
            </span>
          </button>
        )}
      </div>

      {/* Comment Form */}
      {allowComments && showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-emerald-500/35 p-4 sm:p-5 space-y-3.5 gerd-page-enter"
        >
          <h4 className="font-display font-semibold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wide">
            {pickLangText(
              lang,
              'Write a comment or question',
              'አዲስ አስተያየት ይጻፉ',
              'اكتب تعليقاً أو سؤالاً',
              'Yaada ykn gaaffii barreessi',
              'ርኢቶ ወይ ሕቶ ጽሓፍ'
            )}
          </h4>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {pickLangText(lang, 'Your Name', 'ስምዎ', 'الاسم', 'Maqaa Keessan', 'ስምኩም')}
              </label>
              <input
                type="text"
                maxLength={60}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder={pickLangText(
                  lang,
                  'e.g. Yonas or Anonymous',
                  'ምሳሌ፦ ዮናስ',
                  'مثال: يونس أو مجهول',
                  'Fakkeenya: Tolasaa ykn Maqaa Malee',
                  'ንኣብነት፡ ዮናስ ወይ ስም ዘይብሉ'
                )}
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {pickLangText(
                  lang,
                  'Telegram Handle (Optional)',
                  'የቴሌግራም አድራሻ (አማራጭ)',
                  'معرّف تيليجرام (اختياري)',
                  'Teessoo Telegram (Dirqama miti)',
                  'ኣድራሻ ቴሌግራም (ኣማራጺ)'
                )}
              </label>
              <input
                type="text"
                maxLength={60}
                value={telegramHandle}
                onChange={(e) => setTelegramHandle(e.target.value)}
                placeholder="@username"
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {pickLangText(
                lang,
                'Comment or Question',
                'አስተያየት ወይም ጥያቄ',
                'التعليق أو السؤال',
                'Yaada ykn Gaaffii',
                'ርኢቶ ወይ ሕቶ'
              )}{' '}
              *
            </label>
            <textarea
              required
              rows={3}
              maxLength={1000}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={pickLangText(
                lang,
                'Share your feedback, report an issue, or ask a question about this resource...',
                'ስለዚህ አፕ፣ መጽሐፍ ወይም ጽሁፍ ምን ሀሳብ አለዎት?...',
                'شارك برأيك، أو أبلغ عن مشكلة، أو اطرح سؤالاً حول هذا المحتوى...',
                'Yaada keessan qoodaa, rakkoo gabaasaa ykn waa’ee qabeenya kanaa gaafadhaa...',
                'ርኢቶኹም ኣካፍሉ፣ ጸገም ሓብሩ ወይ ብዛዕባ እዚ ትሕዝቶ ሕተቱ...'
              )}
              className="w-full p-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 leading-relaxed"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[40px] px-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              {pickLangText(lang, 'Cancel', 'ይቅር', 'إلغاء', 'Haqi', 'ስረዝ')}
            </button>
            <button
              type="submit"
              disabled={submitting || !commentText.trim()}
              className="min-h-[40px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>
                    {pickLangText(lang, 'Posting...', 'በመላክ ላይ...', 'جارٍ النشر...', 'Maxxansamaa jira...', 'ይልጠፍ ኣሎ...')}
                  </span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {pickLangText(lang, 'Post Comment', 'አስተያየት ላክ', 'إرسال التعليق', 'Yaada Ergi', 'ርኢቶ ስደድ')}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="py-8 text-center text-xs text-slate-500">
          {pickLangText(
            lang,
            'Loading community comments...',
            'አስተያየቶች በመጫን ላይ...',
            'جارٍ تحميل التعليقات...',
            'Yaadawwan hawaasaa fe’amaa jiru...',
            'ርኢቶታት ማሕበረሰብ ይጽዓን ኣሎ...'
          )}
        </div>
      ) : comments.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-6 text-center space-y-2">
          <p className="font-display font-semibold text-sm text-slate-800 dark:text-slate-200">
            {pickLangText(lang, 'No comments yet', 'እስካሁን ምንም አስተያየት የለም', 'لا توجد تعليقات بعد', 'Ammatti yaadni hin jiru', 'ክሳብ ሕጂ ርኢቶ የለን')}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {pickLangText(
              lang,
              'Be the first to share your thoughts or ask a question!',
              'ስለዚህ ይዘት የመጀመሪያውን ጥያቄ ወይም አስተያየት ያጋሩ!',
              'كن أول من يشارك برأيه أو يطرح سؤالاً!',
              'Yaada keessan qooduuf ykn gaaffii gaafachuuf isa jalqabaa ta’aa!',
              'ርኢቶኹም ኣብ ምክፋል ወይ ሕቶ ኣብ ምሕታት ቀዳማይ ኩኑ!'
            )}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => {
            const hasLiked = likedIds.has(comment.id);
            const initials = comment.author_name
              .split(' ')
              .map((w) => w[0])
              .slice(0, 2)
              .join('')
              .toUpperCase() || 'U';

            return (
              <div
                key={comment.id}
                className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 space-y-2.5 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center justify-center font-display font-bold text-xs shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                        {comment.author_name}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        {(() => {
                          const cleanTg = sanitizeTelegramHandle(comment.telegram_handle);
                          return cleanTg ? (
                            <>
                              <a
                                href={`https://t.me/${cleanTg}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#229ED9] hover:underline font-mono truncate"
                              >
                                @{cleanTg}
                              </a>
                              <span>·</span>
                            </>
                          ) : null;
                        })()}
                        <span>{formatPublishedDate(comment.created_at, lang)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLike(comment.id)}
                      className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        hasLiked
                          ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
                          : 'border-slate-200/85 dark:border-white/10 hover:bg-white dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <ThumbsUp className="w-3 h-3" />
                      <span className="font-mono tabular-nums">{comment.likes_count || 0}</span>
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDelete(comment.id)}
                        title="Delete comment"
                        aria-label="Delete comment"
                        className="min-h-[34px] min-w-[34px] rounded-lg border border-slate-200/85 dark:border-white/10 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line ps-10">
                  {comment.comment_text}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
