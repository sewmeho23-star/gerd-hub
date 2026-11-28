/**
 * Telegram Channel Broadcast Generator
 * Formats channel-ready promotional messages with emojis, bilingual highlights,
 * specs, tags, and tracked referral links.
 */

import { AppItem, BookItem, NewsItem } from '../types';
import { PromoResourceInput, buildTrackedResourceUrl } from './promoPost';

export interface TelegramBroadcastOptions {
  languageMode?: 'bilingual' | 'en' | 'am';
  includeHashtags?: boolean;
}

export function formatTelegramBroadcast(
  resource: PromoResourceInput,
  baseUrl: string,
  refCode: string,
  options: TelegramBroadcastOptions = {}
): { text: string; shareUrl: string; directUrl: string; thumbnail?: string } {
  const { languageMode = 'bilingual', includeHashtags = true } = options;
  const trackedUrl = buildTrackedResourceUrl(resource, baseUrl, refCode);

  let text = '';
  let thumbnail = '';

  if (resource.kind === 'app') {
    const app = resource.item as AppItem;
    thumbnail = app.icon_url || app.thumbnail_url;
    const sizeStr = typeof app.size_mb === 'number' ? `${app.size_mb.toFixed(1)} MB` : 'Lightweight';
    const verStr = app.version || '1.0.0';

    const header =
      languageMode === 'am'
        ? `📲 *[አዲስ አንድሮይድ አፕ ተጭኗል]*`
        : languageMode === 'en'
          ? `📲 *[NEW ANDROID APP RELEASE]*`
          : `📲 *[አዲስ አንድሮይድ አፕ / NEW ANDROID APP]*`;

    const descAm = `✨ በGerd Hub ላይ የተረጋገጠ ነጻ የሞባይል አፕ። ያለ ክፍያ በቀጥታ አውርደው ይጠቀሙ።`;
    const descEn = app.description || 'Verified Android mobile application available on Gerd Hub.';

    text = [
      header,
      `🔥 *${app.title}*`,
      ``,
      `🏷️ *ዘውግ (Category):* ${app.category || 'Utilities'}`,
      `📦 *እትም (Version):* v${verStr} | 💾 *መጠን:* ${sizeStr}`,
      `👨‍💻 *አዘጋጅ (Dev):* ${app.developer || 'Habesha Tech'}`,
      `⭐ *ደረጃ:* ${app.rating_avg || '5.0'} / 5.0 (${app.rating_count || 120}+ reviews)`,
      ``,
      languageMode !== 'en' ? `📝 ${descAm}` : null,
      languageMode !== 'am' ? `💡 ${descEn}` : null,
      ``,
      `✅ 100% ቫይረስ-አልባ እና የተረጋገጠ APK`,
      `🚀 ፈጣን ዳውንሎድ ያለ ማስታወቂያ መጨናነቅ`,
      ``,
      `⬇️ *አፑን አሁኑኑ ያውርዱ / Download APK:*`,
      `👉 ${trackedUrl}`,
      ``,
      includeHashtags
        ? `#GerdHub #AndroidApps #EthiopiaTech #FreeAPK #አፕሊኬሽን`
        : '',
    ]
      .filter((line) => line !== null)
      .join('\n');
  } else if (resource.kind === 'book') {
    const book = resource.item as BookItem;
    thumbnail = book.cover_url;
    const pagesStr = book.page_count ? `${book.page_count} ገጾች (Pages)` : 'PDF Handbook';

    const header =
      languageMode === 'am'
        ? `📖 *[አዲስ የፒዲኤፍ መጽሐፍ ተለቋል]*`
        : languageMode === 'en'
          ? `📖 *[NEW PDF BOOK RELEASE]*`
          : `📖 *[አዲስ የፒዲኤፍ መጽሐፍ / NEW PDF BOOK]*`;

    const descAm = `📚 ሙሉ መጽሐፉን በሞባይልዎ በቀጥታ ያንብቡ ወይም ለከመስመር ውጭ (Offline) አገልግሎት ያስቀምጡት።`;
    const descEn = book.description || 'Digital educational handbook available for online & offline reading.';

    text = [
      header,
      `🌟 *${book.title}*`,
      ``,
      `✍️ *ደራሲ (Author):* ${book.author || 'Educational Curator'}`,
      `📄 *መጠን:* ${pagesStr}`,
      `🏷️ *ክፍል:* ${book.category || 'Education'}`,
      ``,
      languageMode !== 'en' ? `📝 ${descAm}` : null,
      languageMode !== 'am' ? `💡 ${descEn}` : null,
      ``,
      `✅ ነጻ የዲጂታል ፒዲኤፍ ንባብ (In-App PDF Viewer)`,
      `📱 ያለ ኢንተርኔት ለማንበብ የሚመች (Offline Library)`,
      ``,
      `👉 *መጽሐፉን በነጻ ያንብቡ / Read Free PDF:*`,
      `${trackedUrl}`,
      ``,
      includeHashtags
        ? `#GerdHub #EthiopiaBooks #PDF #ትምህርት #መጽሐፍት`
        : '',
    ]
      .filter((line) => line !== null)
      .join('\n');
  } else {
    const article = resource.item as NewsItem;
    thumbnail = article.thumbnail_url;

    const header =
      languageMode === 'am'
        ? `✨ *[አዲስ የትምህርት መረጃ እና መመሪያ]*`
        : languageMode === 'en'
          ? `✨ *[NEW EDUCATIONAL GUIDE & BLOG]*`
          : `✨ *[የትምህርት መረጃ / EDUCATIONAL GUIDE]*`;

    const summary = article.excerpt || article.content.slice(0, 150);

    text = [
      header,
      `📰 *${article.title}*`,
      ``,
      `🏷️ *ምድብ:* ${article.category || 'STEM & Education'}`,
      ``,
      `💡 ${summary}`,
      ``,
      `🎧 በድምጽ ያዳምጡ (Text-to-Speech Audio)`,
      `📱 ከመስመር ውጭ (Offline) አስቀምጠው ያንብቡ`,
      ``,
      `📖 *ሙሉውን ጽሁፍ ያንብቡ / Read Full Article:*`,
      `${trackedUrl}`,
      ``,
      includeHashtags
        ? `#GerdHub #EthiopiaEducation #StudyGuide #ብሎግ`
        : '',
    ]
      .filter((line) => line !== null)
      .join('\n');
  }

  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(
    trackedUrl
  )}&text=${encodeURIComponent(text)}`;

  return { text, shareUrl, directUrl: trackedUrl, thumbnail };
}
