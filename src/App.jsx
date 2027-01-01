import { useState, useEffect } from "react";

const RELEASES_API = "https://api.github.com/repos/Abdallahi-Nah/karne-desktop-releases/releases/latest";
const MOBILE_RELEASES_API = "https://api.github.com/repos/Abdallahi-Nah/karne-mobile-releases/releases/latest";
const BETA_RELEASES_API = "https://api.github.com/repos/Abdallahi-Nah/karne-desktop-beta-releases/releases/latest";

function formatSize(bytes) {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(0)} MB`;
}

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
}

// زر الأندرويد: لا يظهر ما لم يوجد إصدار فيه ملف APK
function AndroidDownload() {
  const [apk, setApk] = useState(null);

  useEffect(() => {
    fetch(MOBILE_RELEASES_API)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const asset = (data?.assets || []).find((a) => a.name.endsWith(".apk"));
        if (!asset) return;
        setApk({
          version: data.tag_name?.replace(/^v/, "") || data.name,
          publishedAt: data.published_at,
          downloadUrl: asset.browser_download_url,
          size: asset.size,
        });
      })
      .catch(() => {});
  }, []);

  if (!apk) return null;

  return (
    <div>
      <a
        href={apk.downloadUrl}
        className="inline-flex items-center justify-center gap-3 w-72 bg-green-600 hover:bg-green-700 active:bg-green-700 text-white font-bold px-6 py-5 rounded-2xl transition text-xl shadow-xl shadow-green-600/30 hover:-translate-y-0.5"
      >
        <span>⬇</span>
        <span>تحميل للأندرويد</span>
      </a>
      <p className="text-gray-400 text-sm mt-4" dir="ltr">
        v{apk.version} · {formatSize(apk.size)} · Android
      </p>
      {apk.publishedAt && <p className="text-gray-300 text-xs mt-1">آخر تحديث: {formatDate(apk.publishedAt)}</p>}
    </div>
  );
}

// النسخة التجريبية (staging) للويندوز: زر صغير ومميَّز بتحذير حتى لا يختلط بالنسخة الحقيقية، ولا يظهر ما لم يوجد إصدار تجريبي
function BetaDownload() {
  const [beta, setBeta] = useState(null);

  useEffect(() => {
    fetch(BETA_RELEASES_API)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const asset = (data?.assets || []).find((a) => a.name.endsWith(".exe"));
        if (!asset) return;
        setBeta({
          version: data.tag_name?.replace(/^v/, "") || data.name,
          publishedAt: data.published_at,
          downloadUrl: asset.browser_download_url,
          size: asset.size,
        });
      })
      .catch(() => {});
  }, []);

  if (!beta) return null;

  return (
    <div>
      <a
        href={beta.downloadUrl}
        className="inline-flex items-center justify-center gap-3 w-72 bg-amber-50 hover:bg-amber-100 text-amber-800 border-2 border-amber-300 font-bold px-6 py-5 rounded-2xl transition text-xl hover:-translate-y-0.5"
      >
        <span>🧪</span>
        <span className="whitespace-nowrap">تحميل نسخة تجريبية</span>
      </a>
      <p className="text-gray-400 text-xs mt-3" dir="ltr">
        Beta v{beta.version} · {formatSize(beta.size)} · Windows 10/11 (64-bit)
      </p>
      <p className="text-amber-700 text-xs mt-1">للاختبار فقط — لا تستعملها في البيع الفعلي ولا على أجهزة المحلات</p>
      {beta.publishedAt && <p className="text-gray-300 text-xs mt-1">آخر تحديث: {formatDate(beta.publishedAt)}</p>}
    </div>
  );
}

// صفحة رابط QR الفاتورة (/i/<الرمز>): لا تعرض أى بيانات للفاتورة (خصوصية) — تدعو فقط لفتحها داخل التطبيق
const INVOICE_CODE = /^\/i\/([0-9a-f]{44})\/?$/i;

function InvoiceOpen({ code }) {
  const deepLink = `elgawame://invoice/${code}`;
  useEffect(() => {
    // على الهاتف نحاول فتح التطبيق مباشرة؛ إن لم يكن مثبَّتاً تبقى الصفحة وتظهر التعليمات
    if (/android|iphone|ipad/i.test(navigator.userAgent)) {
      const t = setTimeout(() => { window.location.href = deepLink; }, 300);
      return () => clearTimeout(t);
    }
  }, [deepLink]);
  return (
    <div dir="rtl" className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="bg-white rounded-2xl shadow p-8 max-w-md w-full text-center">
        <h1 className="text-xl font-bold text-gray-800 mb-2">فاتورة من الْڭوَّامْ</h1>
        <p className="text-sm text-gray-500 mb-6">لحماية الخصوصية، تفاصيل الفاتورة لا تظهر هنا. افتحها داخل التطبيق بحساب المحل.</p>
        <a href={deepLink} className="block w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl py-3 mb-3">
          فتح الفاتورة فى تطبيق الهاتف
        </a>
        <p className="text-xs text-gray-500 mb-4">على الكمبيوتر: افتح EL-GAWAME ثم اضغط «مسح QR فاتورة» أو استعمل ماسح الباركود.</p>
        <a href="/" className="text-sm text-emerald-700 underline">تحميل التطبيق</a>
      </div>
    </div>
  );
}

export default function App() {
  const m = typeof window !== "undefined" ? window.location.pathname.match(INVOICE_CODE) : null;
  return m ? <InvoiceOpen code={m[1].toLowerCase()} /> : <DownloadPage />;
}

function DownloadPage() {
  const [release, setRelease] = useState(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(RELEASES_API)
      .then((res) => {
        if (!res.ok) throw new Error("network");
        return res.json();
      })
      .then((data) => {
        const exeAsset = (data.assets || []).find((a) => a.name.endsWith(".exe"));
        setRelease({
          version: data.tag_name?.replace(/^v/, "") || data.name,
          publishedAt: data.published_at,
          downloadUrl: exeAsset?.browser_download_url,
          size: exeAsset?.size,
          releasesPageUrl: data.html_url,
        });
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-full bg-gradient-to-b from-karne-50 to-white flex flex-col">
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-5xl w-full text-center">
          <img src="/icon.png" alt="الْڭوَّامْ" className="w-24 h-24 mx-auto mb-6 rounded-3xl shadow-lg shadow-karne-600/20" />

          <h1 className="text-4xl font-black text-gray-900 mb-3">الْڭوَّامْ</h1>
          <p className="text-gray-500 mb-10 leading-relaxed">
            تطبيق نقطة البيع وإدارة المخزون للمحلات التجارية
          </p>

          {loading && (
            <div className="h-14 w-64 mx-auto rounded-2xl bg-gray-100 animate-pulse" />
          )}

          {!loading && error && (
            <div>
              <p className="text-red-600 text-sm mb-4">تعذّر التحقق من آخر إصدار حالياً</p>
              <a
                href="https://github.com/Abdallahi-Nah/karne-desktop-releases/releases/latest"
                className="inline-flex items-center gap-2 bg-karne-600 hover:bg-karne-700 text-white font-bold px-8 py-4 rounded-2xl transition text-lg"
              >
                فتح صفحة الإصدارات
              </a>
            </div>
          )}

          <div className="flex flex-wrap justify-center items-start gap-x-6 gap-y-10">
          {!loading && !error && release?.downloadUrl && (
            <div>
              <a
                href={release.downloadUrl}
                className="inline-flex items-center justify-center gap-3 w-72 bg-karne-600 hover:bg-karne-700 active:bg-karne-700 text-white font-bold px-6 py-5 rounded-2xl transition text-xl shadow-xl shadow-karne-600/30 hover:shadow-karne-600/40 hover:-translate-y-0.5"
              >
                <span>⬇</span>
                <span>تحميل للويندوز</span>
              </a>
              <p className="text-gray-400 text-sm mt-5" dir="ltr">
                v{release.version} · {formatSize(release.size)} · Windows 10/11 (64-bit)
              </p>
              {release.publishedAt && (
                <p className="text-gray-300 text-xs mt-1">
                  آخر تحديث: {formatDate(release.publishedAt)}
                </p>
              )}
            </div>
          )}

          {!loading && !error && !release?.downloadUrl && (
            <p className="text-gray-400 text-sm">لا يوجد إصدار متاح للتحميل حالياً</p>
          )}

          <AndroidDownload />
          <BetaDownload />
          </div>
        </div>
      </main>

      <footer className="text-center text-gray-300 text-xs pb-6">
        الْڭوَّامْ
      </footer>
    </div>
  );
}
