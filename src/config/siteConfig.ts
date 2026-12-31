// Edit the quoted text below. Empty lists hide sections; never invent results or office hours.
export type OfficeHour = { weekday: number; start: string; end: string; slotMinutes: number }; // Sunday=0, Saturday=6. Tehran time.
export type Story = {
  id: string;
  year: string;
  name: string;
  field: string;
  university: string;
  line1: string;
  line2: string;
  line3: string;
  photo?: string;
};
export type ServiceDetails = {
  price?: string;
  duration?: string;
  sessions?: string;
  address?: string;
  hours?: string;
  channels?: string[];
  availability?: string;
};
export type Course = {
  id: string;
  title: string;
  track: "فردی" | "سازمانی" | "مدارس";
  format: string;
  audience: string;
  duration?: string;
  start?: string;
  status: "ثبت‌نام باز" | "به‌زودی";
  placeholder?: boolean;
};
export const siteConfig = {
  name: "آکادمی تحصیلی مجتبی حسینیان",
  department: "دپارتمان مشاوره تحصیلی مجتبی حسینیان",
  counselor: "مجتبی حسینیان",
  school: "", // TODO: replace with your actual school name, or leave empty.
  phone: "0914 830 0070",
  instagram: "mojtaba.hosseiniyan",
  logo: "", // Optional local image inside public/brand/. Wordmark used if absent.
  // Counselor portrait shown on the home profile card, above the name.
  // Put the file inside public/brand/ and write its path here, e.g. "brand/counselor.png".
  // Leave "" to show the plain silhouette instead. Publish only with the counselor's consent.
  counselorPhoto: "brand/counselor.png",
  about: {
    subtitle: "همراهی دانش‌آموزان و والدین، از شناخت شرایط تا ساختن قدم‌های بعدی.",
    paragraphs: [
      "در آکادمی تحصیلی مجتبی حسینیان، مشاوره با شنیدن شرایط واقعی دانش‌آموز و خانواده آغاز می‌شود. هدف، روشن‌تر کردن مسیر و تبدیل آن به تمرین‌ها و تصمیم‌های قابل اجراست.",
      "خدمات شامل مشاوره تحصیلی، روش‌های مطالعه، هدایت تحصیلی و انتخاب رشته، استعدادیابی، آموزش والدین، دوره‌های رشد و کوچینگ کسب‌وکار است. نتیجه مشخص یا قبولی تضمین نمی‌شود؛ مسیر با همراهی و بازبینی پیش می‌رود.",
    ],
  },
  // Which service the wide top banner stands for. Its option is shown together with
  // the banner at the top of the home page and hidden from the services grid below.
  // Write "" to keep every service in the grid and show no banner.
  bannerService: "academic-counseling",
  // Order of the service cards, read from the top-left. Only listed services appear on the home grid.
  serviceOrder: ["talent-discovery", "academic-counseling", "academic-guidance", "business-coaching", "study-methods", "parents"],
  // IMAGE SLOTS: put files in public/brand/ and write the path in the matching slot.
  // Empty slots are simply hidden. heroBackground = wide background behind the home intro.
  // banner = wide landscape image at the very top of the home page.
  // services = one poster per service page (key = service slug). instagramPosts = home gallery.
  images: {
    heroBackground: "brand/hero-bg.svg",
    banner: "brand/banner.jpg",
    about: "brand/about.webp", // Portrait shown on the "درباره ما" page.
    services: {
      "talent-discovery": "brand/posts/talent.webp",
      "academic-counseling": "brand/posts/academic-counseling.webp",
      parents: "brand/posts/parents.webp",
      "study-methods": "brand/posts/study-methods.webp",
      "academic-guidance": "brand/posts/academic-guidance.webp",
      "business-coaching": "brand/posts/business-coaching.webp",
    } as Record<string, string>,
    instagramPosts: [
      { src: "brand/posts/department.webp", alt: "دپارتمان تحصیلی مجتبی حسینیان" },
      { src: "brand/posts/why-us.webp", alt: "چرا حرفه‌ای‌ها مجتبی حسینیان را انتخاب می‌کنند" },
      { src: "brand/posts/talent.webp", alt: "واقعیت‌های استعدادیابی" },
      { src: "brand/posts/parents.webp", alt: "والدین فرهیخته، نوجوان موفق" },
    ],
    // Gallery files stay local. Add the user's new images here; every image opens uncropped.
    // Example: { src: "brand/gallery/photo-1.webp", alt: "توضیح تصویر" }
    topRankPhotos: [
      { src: "brand/gallery/top-rank-1.webp", alt: "رتبه یک کنکور در کنار مشاور" },
      { src: "brand/gallery/top-rank-2.webp", alt: "جشن رتبه یک کنکور همراه خانواده" },
      { src: "brand/gallery/top-rank-3.webp", alt: "عکس یادگاری رتبه یک کنکور" },
    ] as { src: string; alt: string }[],
    serviceGalleries: {
      "academic-counseling": [
        { src: "brand/gallery/konkur-results-poster.webp", alt: "نتایج و قبولی‌های کنکور" },
      ],
      "academic-guidance": [
        { src: "brand/gallery/entekhab-reshte-roadmap-a4.webp", alt: "نقشه راه انتخاب رشته در ۱۴ مرحله" },
        { src: "brand/gallery/entekhab-reshte-roadmap-square.webp", alt: "مراحل انتخاب رشته و نقشه راه" },
        { src: "brand/gallery/entekhab-reshte-story-1.webp", alt: "پوستر خدمات انتخاب رشته ۱۴۰۵" },
        { src: "brand/gallery/entekhab-reshte-story-2.webp", alt: "پوستر انتخاب رشته کنکور ۱۴۰۵" },
        { src: "brand/gallery/entekhab-reshte-poster-blue.webp", alt: "معرفی انتخاب رشته ۱۴۰۵" },
        { src: "brand/gallery/entekhab-reshte-poster-dark.webp", alt: "پوستر مشاوره و انتخاب رشته" },
      ],
    } as Record<string, { src: string; alt: string }[]>,
    gallery: [
      { src: "brand/gallery/top-rank-1.webp", alt: "رتبه یک کنکور در کنار مشاور" },
      { src: "brand/gallery/top-rank-2.webp", alt: "جشن رتبه یک کنکور همراه خانواده" },
      { src: "brand/gallery/top-rank-3.webp", alt: "عکس یادگاری رتبه یک کنکور" },
      { src: "brand/gallery/konkur-results-poster.webp", alt: "نتایج و قبولی‌های کنکور" },
      { src: "brand/gallery/entekhab-reshte-roadmap-a4.webp", alt: "نقشه راه انتخاب رشته در ۱۴ مرحله" },
      { src: "brand/gallery/entekhab-reshte-roadmap-square.webp", alt: "مراحل انتخاب رشته و نقشه راه" },
      { src: "brand/gallery/entekhab-reshte-story-1.webp", alt: "پوستر خدمات انتخاب رشته ۱۴۰۵" },
      { src: "brand/gallery/entekhab-reshte-story-2.webp", alt: "پوستر انتخاب رشته کنکور ۱۴۰۵" },
      { src: "brand/gallery/entekhab-reshte-poster-blue.webp", alt: "معرفی انتخاب رشته ۱۴۰۵" },
      { src: "brand/gallery/entekhab-reshte-poster-dark.webp", alt: "پوستر مشاوره و انتخاب رشته" },
      { src: "brand/posts/konkur-results.webp", alt: "روز اعلام نتایج کنکور و حضور رتبه یک کنکور کشور" },
      { src: "brand/posts/study-methods.webp", alt: "تدریس مهارت‌های پیشرفته یادگیری" },
      { src: "brand/posts/academic-guidance.webp", alt: "انتخاب رشته" },
      { src: "brand/posts/parents.webp", alt: "والدگری حرفه‌ای" },
      { src: "brand/posts/business-coaching.webp", alt: "مشاوره کسب و کار" },
      { src: "brand/posts/talent.webp", alt: "واقعیت‌های استعدادیابی" },
      { src: "brand/posts/academic-counseling.webp", alt: "مشاوره تحصیلی از ششم تا کنکور" },
      { src: "brand/posts/department.webp", alt: "دپارتمان تحصیلی مجتبی حسینیان" },
      { src: "brand/posts/why-us.webp", alt: "چرا حرفه‌ای‌ها مجتبی حسینیان را انتخاب می‌کنند" },
      { src: "brand/banner.jpg", alt: "مشاوره به سبک مجتبی حسینیان" },
    ] as { src: string; alt: string }[],
  },
  channels: { eitaa: "", bale: "", telegram: "" }, // Plain profile links only.
  officeHours: [] as OfficeHour[], // TODO: replace with confirmed hours. No hours are assumed.
  unavailableDates: [] as string[], // Confirmed closures, YYYY-MM-DD (Gregorian).
  occupiedSlots: [] as string[], // Confirmed occupied ISO timestamps. Requests are NOT confirmed reservations.
  thursdayWeekend: false,
  announcements: [] as string[], // TODO: add verified announcements.
  events: [] as { title: string; date: string; description: string }[], // TODO: add verified events.
  statistics: [] as { label: string; value: number }[], // Verified figures only.
  // Publish students' names/photos only with their (and a parent's) consent.
  // TODO: replace these deliberately obvious placeholders only after obtaining consent.
  stories: [
    {
      id: "sample",
      year: "۱۴۰۵",
      name: "نام دانش‌آموز",
      field: "رشته نمونه",
      university: "نام دانشگاه",
      line1: "رتبه …",
      line2: "رشته تحصیلی …",
      line3: "دانشگاه …",
    },
  ] as Story[],
  officialGuidance: "https://my.medu.ir",
  officialLinks: [
    { label: "سازمان سنجش آموزش کشور", url: "https://www.sanjesh.org" },
    { label: "پنجره خدمات آموزش‌وپرورش", url: "https://my.medu.ir" },
  ],
  resources: [] as { title: string; url: string }[],
  emergency: [
    { name: "اورژانس اجتماعی", phone: "123" },
    { name: "مشاوره بهزیستی", phone: "1480" },
    { name: "اورژانس پزشکی", phone: "115" },
  ],
  privacy:
    "ابزارهای مطالعه بدون ثبت‌نام در همین مرورگر ذخیره می‌شوند. اگر حساب بسازید، مشخصات پروفایل، درخواست نوبت، برنامه مشاور و گفتگوهای شما به‌صورت خصوصی ذخیره می‌شود؛ هر کاربر فقط اطلاعات خودش را می‌بیند و دو حساب مدیر برای ارائه خدمات به اطلاعات کاربران دسترسی دارند. جزئیات درخواست نوبت برای هماهنگی به بات تلگرام مدیر ارسال می‌شود. فایل‌های گفتگو خصوصی‌اند. در راهنمای هوشمند انتخاب خدمت، فقط متن شرایط تحصیلی و هدف بدون نام و راه تماس ارسال می‌شود و ذخیره نمی‌شود. رازداری گفتگو با مشاور تابع قوانین مدرسه است؛ در موارد خطر برای خود یا دیگران، ممکن است کمک یک فرد مسئول لازم باشد.", // Review with the school's counselor.
  faq: [
    {
      q: "برای رزرو نوبت به ثبت‌نام نیاز دارم؟",
      a: "برای پیگیری وضعیت در سایت و دریافت اعلان تلگرامی مشاور، بله. ساخت پیام دستی و ارسال از راه‌های ارتباطی هم بدون حساب ممکن است. نوبت فقط پس از تأیید مشاور قطعی می‌شود.",
    },
    {
      q: "قطب‌نمای تحصیلی یک آزمون رسمی است؟",
      a: "خیر. ابزاری غیررسمی برای خودشناسی است. انتخاب رشته را با راهنمایی مشاور و اطلاعات رسمی انجام دهید.",
    },
    {
      q: "پاسخ‌ها و برنامه من کجا می‌ماند؟",
      a: "فقط در مرورگر همین دستگاه. از صفحه حریم خصوصی می‌توانید همه داده‌های ذخیره‌شده را پاک کنید.",
    },
    {
      q: "اولیا هم می‌توانند نوبت بگیرند؟",
      a: "بله. در بخش ویژه والدین، درخواست نوبت اولیا را انتخاب کنید.",
    },
  ],
  tips: [
    "پیش از شروع، فقط یک هدف کوچک و روشن برای این جلسه بنویسید.",
    "کتاب را ببندید و آنچه یاد گرفته‌اید با زبان خودتان توضیح دهید.",
    "اشتباه امروز را در دفتر غلط‌ها ثبت کنید؛ فردا دوباره آن را حل کنید.",
    "استراحت و خواب کافی بخشی از برنامه مطالعه شما هستند.",
    "مرور کوتاه و تکرارشونده، از یک مرور طولانی مؤثرتر است.",
  ],
  services: {} as Record<string, { common?: ServiceDetails; inPerson?: ServiceDetails; online?: ServiceDetails }>, // TODO: add confirmed prices, address and hours per service slug. Empty means coordinate when booking.
  courses: [
    // TODO: replace these example TOPICS with confirmed courses. Not an actual course announcement.
    {
      id: "sample-goals",
      title: "موضوع نمونه — هدف‌گذاری و مدیریت زمان",
      track: "فردی",
      format: "هماهنگ می‌شود",
      audience: "علاقه‌مندان",
      status: "به‌زودی",
      placeholder: true,
    },
    {
      id: "sample-communication",
      title: "موضوع نمونه — مهارت ارتباط و کار تیمی",
      track: "سازمانی",
      format: "هماهنگ می‌شود",
      audience: "تیم‌ها",
      status: "به‌زودی",
      placeholder: true,
    },
    {
      id: "sample-emotions",
      title: "موضوع نمونه — خودآگاهی و هیجان‌ها",
      track: "مدارس",
      format: "هماهنگ می‌شود",
      audience: "مدارس",
      status: "به‌زودی",
      placeholder: true,
    },
  ] as Course[],
  parentExercises: [
    "این هفته، ده دقیقه بدون نصیحت فقط به تجربه روز فرزندتان گوش بدهید.",
    "یک توافق کوچک درباره زمان گوشی با مشارکت فرزندتان بنویسید.",
    "یک تلاش مشخص فرزندتان را ببینید و بدون مقایسه از آن قدردانی کنید.",
  ],
  features: { studio: true, compass: true },
};
