import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { I18N } from '../i18n';
import { AppLanguage } from '../types';
import { pickLangText } from '../utils/localize';
import { sanitizePlainText, sanitizeRichText } from '../utils/sanitize';

export type LegalRoutePath = '/privacy-policy' | '/terms-of-service' | '/about';

export function parseLegalRoute(pathname: string): LegalRoutePath | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/privacy-policy') return '/privacy-policy';
  if (normalized === '/terms-of-service') return '/terms-of-service';
  if (normalized === '/about') return '/about';
  return null;
}

interface LegalPageShellProps {
  currentPath: LegalRoutePath;
  lang: AppLanguage;
  onBackHome: () => void;
  onNavigatePath: (path: LegalRoutePath) => void;
  children: React.ReactNode;
}

const LegalPageShell: React.FC<LegalPageShellProps> = ({
  currentPath,
  lang,
  onBackHome,
  onNavigatePath,
  children,
}) => {
  const t = I18N[lang];

  const tabs: { path: LegalRoutePath; label: string; icon: React.ReactNode }[] = [
    {
      path: '/privacy-policy',
      label: t.privacyPolicyNav,
      icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
    },
    {
      path: '/terms-of-service',
      label: t.termsOfServiceNav,
      icon: <FileText className="w-4 h-4 shrink-0" />,
    },
    {
      path: '/about',
      label: t.aboutContactNav,
      icon: <Info className="w-4 h-4 shrink-0" />,
    },
  ];

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: LegalRoutePath
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigatePath(path);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* Top Breadcrumb & Quick Legal Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <a
          href="/"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            onBackHome();
          }}
          className="inline-flex items-center gap-2 self-start min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-all duration-200 active:scale-[0.98]"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-600 dark:text-emerald-400 rtl:rotate-180" />
          <span>{t.backToHome}</span>
        </a>

        <nav
          aria-label="Legal and support pages"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
        >
          {tabs.map((tab) => {
            const active = currentPath === tab.path;
            return (
              <a
                key={tab.path}
                href={tab.path}
                onClick={(e) => handleNavClick(e, tab.path)}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 whitespace-nowrap min-h-[44px] px-3.5 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all duration-200 active:scale-[0.98] ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                    : 'bg-white dark:bg-[#121826] text-slate-600 dark:text-slate-300 border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </a>
            );
          })}
        </nav>
      </div>

      {children}
    </div>
  );
};

interface LegalPageProps {
  lang: AppLanguage;
  onBackHome: () => void;
  onNavigatePath: (path: LegalRoutePath) => void;
}

export const PrivacyPolicyPage: React.FC<LegalPageProps> = ({
  lang,
  onBackHome,
  onNavigatePath,
}) => {
  return (
    <LegalPageShell
      currentPath="/privacy-policy"
      lang={lang}
      onBackHome={onBackHome}
      onNavigatePath={onNavigatePath}
    >
      <article className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 sm:p-10 shadow-sm space-y-7">
        <header className="border-b border-slate-200/80 dark:border-white/10 pb-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>/privacy-policy</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-slate-50">
            {pickLangText(
              lang,
              'Privacy Policy for Gerd Hub',
              'የGerd Hub የግላዊነት ፖሊሲ',
              'سياسة الخصوصية لـ Gerd Hub',
              'Imaammata Dhuunfaa Gerd Hub',
              'ናይ Gerd Hub ፖሊሲ ብሕትውና'
            )}
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
            {pickLangText(
              lang,
              'Last Updated: November 23, 2026',
              'መጨረሻ የተሻሻለው፦ ህዳር 23, 2026',
              'آخر تحديث: 23 نوفمبر 2026',
              'Kan Dhuma Fooyya’e: Sadaasa 23, 2026',
              'መወዳእታ ዝተሓደሰሉ: ሕዳር 23, 2026'
            )}
          </p>
        </header>

        <div className="space-y-7 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(lang, '1. Introduction', '1. መግቢያ', '1. مقدمة', '1. Seensa', '1. መእተዊ')}
            </h2>
            <p>
              Welcome to Gerd Hub (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;). We are committed to
              protecting your privacy. This Privacy Policy explains how your information is
              collected, used, and disclosed by Gerd Hub when you use our website and our mobile
              application (collectively, the &ldquo;Service&rdquo;). By accessing or using our Service, you
              agree to the collection and use of information in accordance with this policy.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(
                lang,
                '2. Information We Collect',
                '2. የምንሰበስበው መረጃ',
                '2. المعلومات التي نجمعها',
                '2. Odeeffannoo Nuti Walitti Qabnu',
                '2. እንእክቦ ሓበሬታ'
              )}
            </h2>
            <ul className="list-disc ps-5 space-y-2 marker:text-emerald-500">
              <li>
                <strong className="text-slate-900 dark:text-slate-100">Account Information:</strong>{' '}
                If you register or interact with certain features, we may collect personal
                information such as your name and email address. Your data is securely stored and
                managed using Supabase infrastructure.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-100">Usage &amp; Device Data:</strong>{' '}
                We automatically collect information that your browser or mobile device sends
                whenever you visit our Service. This may include your IP address, browser type,
                device model, operating system, pages visited, and time spent on the Service.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(
                lang,
                '3. Cookies, Advertising IDs, and Third-Party Ad Networks',
                '3. ኩኪዎች፣ የማስታወቂያ መለያዎች እና የሶስተኛ ወገን ማስታወቂያዎች',
                '3. ملفات تعريف الارتباط ومعرّفات الإعلانات وشبكات الإعلان الخارجية',
                '3. Kuukiiwwan, Eenyummeessitoota Beeksisaafi Neetworkiiwwan Beeksisa Qaama Sadaffaa',
                '3. ኩኪታት፡ መለለዪታት መወዓውዒን ናይ ሳልሳይ ወገን መርበባት መወዓውዒን'
              )}
            </h2>
            <p>
              Gerd Hub uses third-party advertising companies to serve ads when you visit our
              website or use our mobile app. These networks include, but are not limited to:
            </p>
            <ul className="list-disc ps-5 space-y-1.5 marker:text-emerald-500">
              <li>Google AdSense (for web advertising)</li>
              <li>Google AdMob (for mobile app advertising)</li>
              <li>Adsterra, Monetag, and other partner ad networks</li>
            </ul>
            <ul className="list-disc ps-5 space-y-2 pt-1 marker:text-emerald-500">
              <li>
                <strong className="text-slate-900 dark:text-slate-100">Web Cookies:</strong>{' '}
                Third-party vendors, including Google, use cookies and web beacons to serve ads
                based on a user&apos;s prior visits to Gerd Hub or other websites on the internet.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-100">Mobile Advertising IDs:</strong>{' '}
                In our mobile application, ad networks may collect and use your device&apos;s
                Advertising ID (such as Google Advertising ID / AAID) and non-personal device
                identifiers to deliver relevant advertisements and measure ad performance.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-100">Opt-Out Options:</strong>{' '}
                Users may opt out of personalized advertising by visiting Google&apos;s Ads Settings (
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 dark:text-emerald-400 underline hover:text-emerald-500 break-all"
                >
                  https://adssettings.google.com
                </a>
                ) or by visiting{' '}
                <a
                  href="https://www.aboutads.info"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 dark:text-emerald-400 underline hover:text-emerald-500"
                >
                  www.aboutads.info
                </a>
                . You can also reset or limit your Advertising ID in your mobile device settings.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(
                lang,
                '4. How We Use Your Information',
                '4. መረጃዎን እንዴት እንደምንጠቀምበት',
                '4. كيف نستخدم معلوماتك',
                '4. Odeeffannoo Keessan Akkamitti Akka Itti Fayyadamnu',
                '4. ሓበሬታኹም ከመይ ከም እንጥቀመሉ'
              )}
            </h2>
            <p>We use the collected data to:</p>
            <ul className="list-disc ps-5 space-y-1.5 marker:text-emerald-500">
              <li>Provide, operate, and maintain our website and mobile application.</li>
              <li>
                Improve, personalize, and expand our content (apps, PDFs, images, videos, and
                articles).
              </li>
              <li>Display relevant advertisements to keep our Service free for all users.</li>
              <li>Detect, prevent, and address technical issues or security threats.</li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(
                lang,
                '5. Data Retention and Account Deletion',
                '5. የውሂብ አጠባበቅ እና መለያ ስረዛ',
                '5. الاحتفاظ بالبيانات وحذف الحساب',
                '5. Tursiisa Daataa fi Haqumsa Herregaa',
                '5. ምዕቃብ ዳታን ምስራዝ ሕሳብን'
              )}
            </h2>
            <p>
              We retain your personal information only for as long as necessary to provide you with
              our Service. You have the right to request access to, correction of, or deletion of
              your personal data at any time. To request account or data deletion, please contact
              us at{' '}
              <a
                href="mailto:promptdotai@gmail.com"
                className="text-emerald-600 dark:text-emerald-400 font-medium underline hover:text-emerald-500"
              >
                promptdotai@gmail.com
              </a>
              .
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(
                lang,
                "6. Children's Privacy",
                '6. የህጻናት ግላዊነት',
                '6. خصوصية الأطفال',
                '6. Dhuunfaa Daa’immanii',
                '6. ብሕትውና ህጻናት'
              )}
            </h2>
            <p>
              Our Service does not address anyone under the age of 13. We do not knowingly collect
              personally identifiable information from children under 13. If you are a parent or
              guardian and you are aware that your child has provided us with personal data, please
              contact us immediately so we can take necessary action.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(
                lang,
                '7. Changes to This Privacy Policy',
                '7. የግላዊነት ፖሊሲው ማሻሻያዎች',
                '7. التغييرات على سياسة الخصوصية هذه',
                '7. Jijjiirama Imaammata Dhuunfaa Kanaa',
                '7. ለውጥታት ኣብዚ ፖሊሲ ብሕትውና'
              )}
            </h2>
            <p>
              We may update our Privacy Policy from time to time. We will notify you of any changes
              by posting the new Privacy Policy on this page and updating the &ldquo;Last Updated&rdquo; date.
            </p>
          </section>

          <section className="space-y-2.5 rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(lang, '8. Contact Us', '8. ያግኙን', '8. اتصل بنا', '8. Nu Quunnamaa', '8. ርኸቡና')}
            </h2>
            <p>If you have any questions about this Privacy Policy, please contact us at:</p>
            <p className="font-medium">
              Email:{' '}
              <a
                href="mailto:promptdotai@gmail.com"
                className="text-emerald-600 dark:text-emerald-400 underline hover:text-emerald-500"
              >
                promptdotai@gmail.com
              </a>
            </p>
          </section>
        </div>
      </article>
    </LegalPageShell>
  );
};

export const TermsOfServicePage: React.FC<LegalPageProps> = ({
  lang,
  onBackHome,
  onNavigatePath,
}) => {
  return (
    <LegalPageShell
      currentPath="/terms-of-service"
      lang={lang}
      onBackHome={onBackHome}
      onNavigatePath={onNavigatePath}
    >
      <article className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 sm:p-10 shadow-sm space-y-7">
        <header className="border-b border-slate-200/80 dark:border-white/10 pb-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <FileText className="w-4 h-4" />
            <span>/terms-of-service</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-slate-50">
            {pickLangText(
              lang,
              'Terms of Service for Gerd Hub',
              'የGerd Hub የአገልግሎት ውል',
              'شروط الخدمة لـ Gerd Hub',
              'Haalawwan Tajaajilaa Gerd Hub',
              'ውዕል ኣገልግሎት Gerd Hub'
            )}
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
            {pickLangText(
              lang,
              'Last Updated: November 23, 2026',
              'መጨረሻ የተሻሻለው፦ ህዳር 23, 2026',
              'آخر تحديث: 23 نوفمبر 2026',
              'Kan Dhuma Fooyya’e: Sadaasa 23, 2026',
              'መወዳእታ ዝተሓደሰሉ: ሕዳር 23, 2026'
            )}
          </p>
        </header>

        <div className="space-y-7 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(lang, '1. Acceptance of Terms', '1. ውሉን መቀበል', '1. قبول الشروط', '1. Fudhannaa Haalawwanii', '1. ምቕባል ውዕል')}
            </h2>
            <p>
              By accessing and using the Gerd Hub website and mobile application (&ldquo;Service&rdquo;), you
              accept and agree to be bound by the terms and provisions of this agreement. If you do
              not agree to these Terms of Service, please do not use our Service.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(
                lang,
                '2. Description of Service',
                '2. የአገልግሎቱ መግለጫ',
                '2. وصف الخدمة',
                '2. Ibsa Tajaajilaa',
                '2. መግለጺ ኣገልግሎት'
              )}
            </h2>
            <p>
              Gerd Hub is a digital content and resource platform providing users with access to
              educational materials, PDF documents, software/app recommendations, articles, images,
              and videos free of charge, supported by advertisements.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(lang, '3. Acceptable Use', '3. ተቀባይነት ያለው አጠቃቀም', '3. الاستخدام المقبول', '3. Itti Fayyadama Fudhatamaa', '3. ቅቡል ኣጠቓቕማ')}
            </h2>
            <p>You agree to use Gerd Hub only for lawful purposes. You are prohibited from:</p>
            <ul className="list-disc ps-5 space-y-1.5 marker:text-emerald-500">
              <li>
                Attempting to bypass, disable, or interfere with security features or advertisements
                on the Service.
              </li>
              <li>
                Using automated scripts, bots, or scrapers to extract data or files from Gerd Hub
                without permission.
              </li>
              <li>
                Uploading, distributing, or transmitting any malicious code, viruses, or harmful
                software.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(
                lang,
                '4. Intellectual Property and DMCA / Copyright Policy',
                '4. የአዕምሯዊ ንብረት እና የቅጂ መብት ፖሊሲ',
                '4. الملكية الفكرية وسياسة حقوق النشر وDMCA',
                '4. Qabeenya Sammuu fi Imaammata Mirga Waraabbii / DMCA',
                '4. ኣእምሮኣዊ ንብረትን ፖሊሲ መሰል ቅዳሕ / DMCA'
              )}
            </h2>
            <p>
              All original content, branding, logos, and design elements on Gerd Hub are the
              intellectual property of Gerd Hub. Some downloadable resources, PDFs, or third-party
              app links shared on the platform belong to their respective owners and are provided
              for educational and informational purposes.
            </p>
            <p>
              If you believe that any content on Gerd Hub infringes upon your copyright, please
              notify us immediately at{' '}
              <a
                href="mailto:promptdotai@gmail.com"
                className="text-emerald-600 dark:text-emerald-400 font-medium underline hover:text-emerald-500"
              >
                promptdotai@gmail.com
              </a>{' '}
              with proof of ownership, and we will promptly review and remove the infringing
              material.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(
                lang,
                '5. Third-Party Links and Advertisements',
                '5. የሶስተኛ ወገን ሊንኮች እና ማስታወቂያዎች',
                '5. روابط الجهات الخارجية والإعلانات',
                '5. Geessituuwwan Qaama Sadaffaa fi Beeksisa',
                '5. ናይ ሳልሳይ ወገን ሊንክታትን መወዓውዒታትን'
              )}
            </h2>
            <p>
              Our Service contains advertisements and links to third-party websites, apps, or
              services that are not owned or controlled by Gerd Hub. We have no control over, and
              assume no responsibility for, the content, privacy policies, or practices of any
              third-party websites or applications.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(
                lang,
                '6. Disclaimer of Warranties & Limitation of Liability',
                '6. የዋስትና ማስተባበያ እና የተጠያቂነት ገደብ',
                '6. إخلاء المسؤولية عن الضمانات وحدود المسؤولية',
                '6. Itti Gaafatamummaa fi Waadaa Dhabamsiisuu',
                '6. ካብ ውሕስናን ተሓታትነትን ነጻ ምዃን'
              )}
            </h2>
            <p>
              The Service is provided on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis without warranties
              of any kind. Gerd Hub shall not be liable for any direct, indirect, incidental, or
              consequential damages resulting from your use of the Service or any third-party
              files/applications accessed through our platform.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(lang, '7. Changes to Terms', '7. የውሉ ማሻሻያዎች', '7. التغييرات على الشروط', '7. Jijjiirama Haalawwanii', '7. ለውጥታት ኣብ ውዕል')}
            </h2>
            <p>
              We reserve the right to modify or replace these Terms at any time. Continued use of
              the Service after any such changes constitutes your acceptance of the new Terms.
            </p>
          </section>

          <section className="space-y-2.5 rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {pickLangText(lang, '8. Contact Information', '8. የመገኛ አድራሻ', '8. معلومات التواصل', '8. Odeeffannoo Quunnamtii', '8. ሓበሬታ ርክብ')}
            </h2>
            <p>For any legal inquiries or questions regarding these Terms, contact us at:</p>
            <p className="font-medium">
              Email:{' '}
              <a
                href="mailto:promptdotai@gmail.com"
                className="text-emerald-600 dark:text-emerald-400 underline hover:text-emerald-500"
              >
                promptdotai@gmail.com
              </a>
            </p>
          </section>
        </div>
      </article>
    </LegalPageShell>
  );
};

interface AboutContactPageProps extends LegalPageProps {
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}

export const AboutContactPage: React.FC<AboutContactPageProps> = ({
  lang,
  onBackHome,
  onNavigatePath,
  onToast,
}) => {
  const t = I18N[lang];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    id: string;
    receivedAt: string;
  } | null>(null);

  const cleanName = sanitizePlainText(name, 160);
  const cleanEmail = sanitizePlainText(email, 254);
  const cleanSubject = sanitizePlainText(subject, 250);
  const cleanMessage = sanitizeRichText(message, 5000);

  const mailtoHref = `mailto:promptdotai@gmail.com?subject=${encodeURIComponent(
    cleanSubject || 'Gerd Hub Inquiry'
  )}&body=${encodeURIComponent(
    `${cleanName ? `Name: ${cleanName}\n` : ''}${cleanEmail ? `Email: ${cleanEmail}\n\n` : ''}${cleanMessage}`
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        id?: string;
        receivedAt?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Unable to send message right now.');
      }
      setSubmittedReceipt({
        id: json.id || 'received',
        receivedAt: json.receivedAt || new Date().toISOString(),
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      onToast(t.contactSuccessToast, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send message right now.';
      setErrorMsg(msg);
      onToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LegalPageShell
      currentPath="/about"
      lang={lang}
      onBackHome={onBackHome}
      onNavigatePath={onNavigatePath}
    >
      <div className="space-y-6">
        <article className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 sm:p-10 shadow-sm space-y-7">
          <header className="border-b border-slate-200/80 dark:border-white/10 pb-6 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <Info className="w-4 h-4" />
              <span>/about</span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-slate-50">
              {pickLangText(lang, 'About Gerd Hub', 'ስለ Gerd Hub', 'حول Gerd Hub', 'Waa’ee Gerd Hub', 'ብዛዕባ Gerd Hub')}
            </h1>
          </header>

          <div className="space-y-7 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            <section className="space-y-2.5">
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
                {pickLangText(lang, 'Who We Are', 'እኛ ማን ነን', 'من نحن', 'Nuti Eenyu', 'ንሕና መን ኢና')}
              </h2>
              <p>
                Gerd Hub is an all-in-one digital resource hub dedicated to empowering users with
                accessible technology tools, educational PDFs, helpful mobile applications, and
                insightful guides. Our mission is to make valuable digital resources easy to
                discover, read, and use across both web and mobile devices—completely free of
                charge.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
                {pickLangText(lang, 'What We Offer', 'የምናቀርበው', 'ما نقدمه', 'Waan Nuti Dhiyeessinu', 'እንህቦም ኣገልግሎታት')}
              </h2>
              <ul className="list-disc ps-5 space-y-2 marker:text-emerald-500">
                <li>
                  <strong className="text-slate-900 dark:text-slate-100">
                    Curated Mobile Apps &amp; Software Tools:
                  </strong>{' '}
                  Safe, useful, and productivity-boosting applications.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-slate-100">
                    Educational PDFs &amp; Guides:
                  </strong>{' '}
                  Easy-to-read documents, study materials, and tech/finance guides.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-slate-100">
                    Multimedia Content:
                  </strong>{' '}
                  Informative articles, visuals, and tutorials designed to help you learn, build,
                  and grow across web and mobile devices.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5 rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-5">
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
                {pickLangText(lang, 'Contact Us', 'ያግኙን', 'اتصل بنا', 'Nu Quunnamaa', 'ርኸቡና')}
              </h2>
              <p>
                For general inquiries, feedback, partnership proposals, or copyright/DMCA requests,
                please reach out to us directly via email or through our contact form below:
              </p>
              <p className="font-medium flex items-center gap-2 pt-1">
                <Mail className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Email:</span>
                <a
                  href="mailto:promptdotai@gmail.com"
                  className="text-emerald-600 dark:text-emerald-400 underline hover:text-emerald-500"
                >
                  promptdotai@gmail.com
                </a>
              </p>
            </section>
          </div>
        </article>

        {/* Functional Contact Form */}
        <section
          aria-labelledby="contact-form-heading"
          className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 sm:p-10 shadow-sm space-y-5"
        >
          <div>
            <h2
              id="contact-form-heading"
              className="font-display font-bold text-xl sm:text-2xl tracking-tight text-slate-900 dark:text-slate-50"
            >
              {t.contactFormTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              {t.contactFormSubtitle}
            </p>
          </div>

          {submittedReceipt ? (
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <h3 className="font-display font-bold text-base">{t.contactSentTitle}</h3>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {t.contactSentBody}
              </p>
              <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Ref: {submittedReceipt.id}
              </p>
              <button
                type="button"
                onClick={() => setSubmittedReceipt(null)}
                className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
              >
                {t.contactSendAnother}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {t.contactNameLabel}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.contactNamePlaceholder}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {t.contactEmailLabel}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.contactEmailPlaceholder}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.contactSubjectLabel}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t.contactSubjectPlaceholder}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.contactMessageLabel}
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contactMessagePlaceholder}
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-rose-500">
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>{submitting ? t.contactSendingBtn : t.contactSubmitBtn}</span>
                </button>

                <a
                  href={mailtoHref}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 transition-colors"
                >
                  <Mail className="w-4 h-4 text-emerald-500" />
                  <span>{t.contactOpenEmailApp}</span>
                </a>
              </div>
            </form>
          )}
        </section>
      </div>
    </LegalPageShell>
  );
};
