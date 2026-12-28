/* =====================================================================
   Robotism — ملف البيانات الوحيد
   عدّل النصوص والصور وروابط PDF والفيديو من هنا فقط.

   1) صور البطاقات الحقيقية: ضعها داخل مجلد assets/ ثم اكتب مسارها في حقل image
        البنر الرئيسي    ← ./assets/Minimalist Robotic Arm Workshop.png   (heroSlides)
        البيت الذكي      ← ./assets/Smart Home IoT Control Station.png
        المساعد الصوتي   ← ./assets/Smart Speaker Workbench Glow.png
      (اكتب الاسم مطابقاً تماماً، بما في ذلك الحروف الكبيرة، لأن GitHub Pages يفرّق بينها)

   2) ملفات PDF: ضع الملف مثلاً في assets/pdf/ ثم اكتب في pdfUrl للقسم المطلوب
        pdfUrl: "./assets/pdf/01-introduction.pdf"   (أو رابط https كامل)

   3) الفيديو: ضع الملف مثلاً في assets/video/ ثم اكتب في videoUrl للقسم المطلوب
        videoUrl: "./assets/video/01-introduction.mp4"
      المشغّل يقبل رابطاً مباشراً لملف (mp4 / webm) وليس رابط صفحة YouTube.
      اختياري: steps: [0, 45, 130]  ← بداية كل خطوة بالثواني، لأزرار الخطوة السابقة/التالية.

   4) إضافة دورة جديدة: انسخ كائن دورة داخل courses في التصنيف المطلوب،
      وغيّر id (بالإنجليزية وبدون مسافات ولا يتكرر) واختر level من:
        "beginner"  مبتدئ
        "hobbyist"  هاوي
        "intermediate"  متوسط
        "pro"  محترف
   ===================================================================== */

window.ROBOTISM_DATA = {

  /* قص الشعار داخل الشريط العلوي. القيم محسوبة على صورة 2560×1440.
     إذا استبدلت الشعار بصورة مقصوصة (بأبعاد مختلفة) تُعرض كاملة تلقائياً. */
  brand: {
    name: "Robotism",
    logoDark: "./assets/logo-dark.png",
    logoLight: "./assets/logo-light.png",
    size: { w: 2560, h: 1440 },
    crop: {
      mark: { x: 830, y: 155, w: 885, h: 640 },
      word: { x: 415, y: 815, w: 1720, h: 232 },
      full: { x: 360, y: 150, w: 1860, h: 1100 }
    }
  },

  /* ---------------- شرائح البنر الرئيسي ----------------
     لإضافة إعلان جديد انسخ كائن الشريحة. نقاط التنقل تظهر تلقائياً عند وجود أكثر من شريحة.
     الصورة: اترك الجهة اليسرى داكنة وفارغة والعنصر الأساسي على اليمين (تنعكس تلقائياً في العربي)،
     ولا تضع نصاً داخل الصورة. */
  heroSlides: [
    {
      image: "./assets/Minimalist Robotic Arm Workshop.png",
      title: { ar: "لا تكتفِ بفهم الدائرة. ابنِها وشغّلها بيدك.", en: "Don't just understand the circuit. Build it and power it up." },
      text: { ar: "دورات عملية في الإلكترونيات والمشاريع الهندسية، خطوة بخطوة.", en: "Hands-on electronics and engineering projects, one step at a time." },
      primary: { label: { ar: "ابدأ المساعد الصوتي", en: "Start the Voice Assistant" }, href: "#/course/voice-assistant" },
      secondary: { label: { ar: "استكشف الدورات", en: "Explore courses" }, href: "#/courses" }
    }
  ],

  /* id الدورة المعروضة في قسم "مشروع مميز حالياً" */
  featuredCourse: "voice-assistant",

  levels: {
    beginner:     { ar: "مبتدئ", en: "Beginner",     color: "#10B981" },
    hobbyist:     { ar: "هاوي",  en: "Hobbyist",     color: "#0EA5E9" },
    intermediate: { ar: "متوسط", en: "Intermediate", color: "#F59E0B" },
    pro:          { ar: "محترف", en: "Pro",          color: "#E51D26" }
  },

  /* ---------------- التصنيفات والدورات ---------------- */
  categories: [
    {
      id: "smart-home",
      image: "./assets/Smart Home IoT Control Station.png",   // ← صورة Smart Home
      level: "hobbyist",
      free: true,
      title: { ar: "البيت الذكي", en: "Smart Home" },
      desc: {
        ar: "تحكّم ببيتك بأنظمة تبنيها بيدك، من الحساسات حتى الأوامر الصوتية.",
        en: "Control your home with systems you build yourself, from sensors to voice commands."
      },
      // النبذة التي تظهر عند التأشير على البطاقة (سطر أو سطران). أضفها لأي تصنيف أو دورة جديدة.
      hoverSummary: {
        ar: "مشاريع عملية تحوّل بيتك لأنظمة ذكية تصممها وتبرمجها بنفسك.",
        en: "Hands-on projects that turn your home into smart systems you design and program yourself."
      },
      courses: [
        {
          id: "voice-assistant",
          image: "./assets/Smart Speaker Workbench Glow.png",   // ← صورة المساعد الصوتي
          level: "hobbyist",
          free: true,
          title: { ar: "المساعد الصوتي", en: "Voice Assistant" },
          desc: {
            ar: "ابنِ مساعداً صوتياً يسمعك وينفّذ: من فكرة العقل الذكي حتى الغلاف الخارجي.",
            en: "Build an assistant that hears you and acts: from the smart brain to the enclosure."
          },
          hoverSummary: {
            ar: "ابنِ مساعدك الصوتي الخاص من التصميم والبرمجة والتلحيم حتى الشكل الخارجي.",
            en: "Build your own voice assistant from circuit design, coding, and soldering to the enclosure."
          },

          /* ---------- الأقسام السبعة ---------- */
          sections: [
            {
              id: "intro",
              title: { ar: "المقدمة", en: "Introduction" },
              summary: { ar: "ماذا سنبني، وما الذي تحتاجه قبل البدء.", en: "What we will build and what you need before starting." },
              pdfName: "01-introduction.pdf",
              pdfUrl: "",     // ← PDF المقدمة
              guides: [   // أدلة HTML الجاهزة؛ عند وجودها تُعرض بدل صندوق PDF
                {
                  title: { ar: "دليل المقدمة", en: "Introduction guide" },
                  note: { ar: "فكرة المشروع، القطع، البرامج والملفات", en: "The idea, parts, software and files (Arabic)" },
                  href: "./pdf-guides/voice-assistant/01-intro/index.html",
                  quiz: "./pdf-guides/voice-assistant/01-intro/quiz.html"
                }
              ],
              videoUrl: "",   // ← فيديو المقدمة
              steps: []
            },
            {
              id: "brain",
              title: { ar: "تصميم العقل الذكي", en: "Smart Brain Design" },
              summary: { ar: "كيف يفهم المساعد الأمر ويقرر ماذا يفعل.", en: "How the assistant understands a command and decides what to do." },
              pdfName: "02-smart-brain.pdf",
              pdfUrl: "",     // ← PDF تصميم العقل الذكي
              guides: [
                {
                  title: { ar: "دليل تصميم العقل الذكي", en: "Smart Brain guide" },
                  note: { ar: "ملفات بايثون خطوة بخطوة", en: "The Python files step by step (Arabic)" },
                  href: "./pdf-guides/voice-assistant/02-smart-brain/index.html",
                  quiz: "./pdf-guides/voice-assistant/02-smart-brain/quiz.html"
                }
              ],
              videoUrl: "",   // ← فيديو تصميم العقل الذكي
              steps: []
            },
            {
              id: "circuit",
              title: { ar: "تصميم الدائرة", en: "Circuit Design" },
              summary: { ar: "المخطط الإلكتروني وتوصيل القطع.", en: "The schematic and how the parts connect." },
              pdfName: "03-circuit-design.pdf",
              pdfUrl: "",     // ← PDF تصميم السيركت
              guides: [
                {
                  optional: true,
                  title: { ar: "أساسيات التلحيم", en: "Soldering basics" },
                  note: { ar: "لمن يحتاج تعلّم التلحيم أو لم يلحّم القطع بعد", en: "If you are new to soldering or your parts are not soldered yet (Arabic)" },
                  href: "./pdf-guides/voice-assistant/03c-soldering-basics/index.html"
                },
                {
                  tag: "explainTag",
                  title: { ar: "تصميم الدائرة الكهربائية وتوزيع البنات", en: "Circuit design and pinout" },
                  note: { ar: "المخطط وفحص كل سلك قبل توصيل الكهرباء", en: "Schematic and wire-by-wire checks (Arabic)" },
                  href: "./pdf-guides/voice-assistant/03-circuit/index.html",
                  quiz: "./pdf-guides/voice-assistant/03-circuit/quiz.html"
                }
              ],
              model3d: { src: "./pdf-guides/voice-assistant/03-circuit/circuit3d.data.js", look: "./pdf-guides/voice-assistant/03-circuit/circuit3d.look.js", id: "voice-assistant-circuit" },
              videoUrl: "",   // ← فيديو تصميم السيركت
              steps: []
            },
            {
              id: "programming",
              title: { ar: "برمجة القطع", en: "Hardware Programming" },
              summary: { ar: "رفع الكود واختبار كل قطعة.", en: "Upload the code and test each part." },
              pdfName: "04-programming.pdf",
              pdfUrl: "",     // ← PDF برمجة القطع
              videoUrl: "",   // ← فيديو برمجة القطع
              steps: []
            },
            {
              id: "soldering",
              title: { ar: "التلحيم", en: "Soldering" },
              summary: { ar: "تثبيت التوصيلات بلحام نظيف وآمن.", en: "Make the connections permanent with clean, safe joints." },
              pdfName: "05-soldering.pdf",
              pdfUrl: "",     // ← PDF التلحيم
              videoUrl: "",   // ← فيديو التلحيم
              steps: []
            },
            {
              id: "exterior",
              title: { ar: "التصميم الخارجي", en: "Exterior Design" },
              summary: { ar: "الغلاف الذي يحوّل الدائرة إلى منتج.", en: "The enclosure that turns a circuit into a product." },
              pdfName: "06-exterior-design.pdf",
              pdfUrl: "",     // ← PDF التصميم الخارجي
              videoUrl: "",   // ← فيديو التصميم الخارجي
              steps: []
            },
            {
              id: "conclusion",
              title: { ar: "النهاية", en: "Conclusion" },
              summary: { ar: "الاختبار النهائي وأفكار للتطوير.", en: "Final testing and ideas for what comes next." },
              pdfName: "07-conclusion.pdf",
              pdfUrl: "",     // ← PDF النهاية
              videoUrl: "",   // ← فيديو النهاية
              steps: []
            }
          ]
        }
      ]
    },

    /* بطاقات "قريباً": غير قابلة للضغط. عند جاهزية القسم احذف comingSoon وأضف image وlevel وcourses */
    {
      id: "electronics",
      comingSoon: true,
      icon: "chip",
      title: { ar: "الإلكترونيات والتلحيم", en: "Electronics & Soldering" },
      desc: { ar: "أساسيات الدوائر واللحام النظيف.", en: "Circuit basics and clean soldering." }
    },
    {
      id: "3d-printing",
      comingSoon: true,
      icon: "cube",
      title: { ar: "الطباعة ثلاثية الأبعاد", en: "3D Printing" },
      desc: { ar: "صمّم واطبع أغلفة مشاريعك.", en: "Design and print your project enclosures." }
    },
    {
      id: "drones",
      comingSoon: true,
      icon: "drone",
      title: { ar: "الدرونز", en: "Drones" },
      desc: { ar: "من الهيكل حتى أول تحليق.", en: "From the frame to the first flight." }
    }
  ],

  /* ---------------- نصوص الواجهة ---------------- */
  ui: {
    ar: {
      navHome: "الرئيسية", navCourses: "جميع الدورات", navAbout: "نبذة عن الموقع", navAccount: "الحساب",
      tagline: ["تعلّم", "ابنِ", "نفّذ"],
      comingSoon: "قريباً", soonNote: "قيد الإعداد", featuredNow: "مشروع مميز حالياً", openProject: "ابدأ المشروع", slide: "الشريحة",
      categories: "التصنيفات", allCourses: "جميع الدورات", projects: "المشاريع", all: "الكل",
      free: "مجاني", paid: "مدفوع", projectCount: "عدد المشاريع", sectionCount: "عدد الأقسام",
      noResults: "لا توجد دورات بهذا المستوى حتى الآن.",
      soon: "محتوى هذه الدورة قيد الإعداد.",
      imageHere: "ضع الصورة الحقيقية هنا",
      sectionsTitle: "أقسام المشروع",
      pdfReady: "جاهز للعرض والتحميل", pdfSoon: "ملف PDF جاهز للإضافة قريباً",
      view: "عرض", download: "تحميل PDF",
      guideTag: "دليل", explainTag: "الشرح", openGuide: "عرض الشرائح",
      reviewTag: "مراجعة", reviewTitle: "مراجعة سريعة", reviewNote: "اختبار خفيف للتأكد من فهمك — يمكنك تخطيه في أي وقت", startReview: "ابدأ المراجعة",
      model3dTitle: "الشكل بال3D", model3dNote: "الدائرة على البريد بورد — دوّرها وكبّرها وافحص كل سلك", model3dLoading: "جارٍ تحميل العرض…", model3dError: "تعذّر تحميل العرض. أغلق التبويب وافتحه من جديد.",
      videoEmpty: "قالب الفيديو جاهز — أضف رابط الفيديو أو مسار ملف mp4 في data.js",
      videoError: "تعذّر تشغيل الفيديو. تأكد من المسار في data.js ومن أن الملف mp4 أو webm.",
      preview: "معاينة تجريبية",
      play: "تشغيل", pause: "إيقاف مؤقت", back10: "ترجيع 10 ثوانٍ", fwd10: "تقديم 10 ثوانٍ",
      prevStep: "الخطوة السابقة", nextStep: "الخطوة التالية", mute: "كتم الصوت", unmute: "تشغيل الصوت",
      volume: "مستوى الصوت", speed: "السرعة", fullscreen: "ملء الشاشة", exitFullscreen: "تصغير الشاشة", seek: "شريط التقدم",
      aboutTitle: "نتعلّم بأيدينا",
      about: [
        "في Robotism لا نعلّمك نظريات تحفظها ثم تنساها. نبني معاً مشاريع حقيقية تلمسها بيدك.",
        "تبدأ بأول دائرة بسيطة تشتغل أمامك، ثم تتقدم إلى مساعد صوتي ذكي، وأنظمة بيت ذكي، ودرونز.",
        "ونمشي معك خطوة بخطوة: من التخطيط والتصميم الإلكتروني، إلى البرمجة والتلحيم، حتى الشكل النهائي."
      ],
      aboutSteps: ["التخطيط", "التصميم الإلكتروني", "البرمجة", "التلحيم", "الشكل النهائي"],
      start: "ابدأ من البيت الذكي",
      login: "تسجيل الدخول", signup: "إنشاء حساب", name: "الاسم", email: "البريد الإلكتروني",
      password: "كلمة المرور", newPassword: "كلمة المرور الجديدة", forgot: "نسيت كلمة المرور؟",
      resetTitle: "استعادة كلمة المرور", sendReset: "إرسال رابط الاستعادة", backToLogin: "العودة لتسجيل الدخول",
      savePassword: "حفظ كلمة المرور", google: "المتابعة باستخدام Google", or: "أو", logout: "تسجيل الخروج",
      signedIn: "أنت مسجّل الدخول",
      sbOff: "الربط مع Supabase جاهز للتفعيل: أدخل المفاتيح في ملف config.js. لا تُحفظ أي بيانات حالياً.",
      sbLoadError: "تعذّر الاتصال بـ Supabase. تحقق من الإنترنت ومن المفاتيح.",
      googleOff: "تسجيل الدخول عبر Google غير مفعّل بعد. استخدم البريد الإلكتروني حالياً.",
      needServer: "هذه الخاصية تعمل من رابط الموقع المنشور وليس من الملف المحلي.",
      checkEmail: "تحقق من بريدك الإلكتروني لإكمال العملية.", done: "تم بنجاح.", wait: "لحظة من فضلك…"
    },
    en: {
      navHome: "Home", navCourses: "All Courses", navAbout: "About", navAccount: "Account",
      tagline: ["Learn", "Build", "Make"],
      comingSoon: "Coming Soon", soonNote: "In preparation", featuredNow: "Featured project", openProject: "Start project", slide: "Slide",
      categories: "Categories", allCourses: "All courses", projects: "Projects", all: "All",
      free: "Free", paid: "Paid", projectCount: "Projects", sectionCount: "Sections",
      noResults: "No courses at this level yet.",
      soon: "This course is still being prepared.",
      imageHere: "Add the real photo here",
      sectionsTitle: "Project sections",
      pdfReady: "Ready to view and download", pdfSoon: "PDF file will be added soon",
      view: "View", download: "Download PDF",
      guideTag: "Guide", explainTag: "Walkthrough", openGuide: "View slides",
      reviewTag: "Review", reviewTitle: "Quick review", reviewNote: "A light check of what you understood — skip it any time (Arabic)", startReview: "Start review",
      model3dTitle: "3D view", model3dNote: "The circuit on a breadboard — rotate, zoom and check each wire", model3dLoading: "Loading the 3D view…", model3dError: "Could not load the 3D view. Close this tab and open it again.",
      videoEmpty: "Video template ready — add a video link or mp4 path in data.js",
      videoError: "Could not play this video. Check the path in data.js and use an mp4 or webm file.",
      preview: "Preview mode",
      play: "Play", pause: "Pause", back10: "Back 10 seconds", fwd10: "Forward 10 seconds",
      prevStep: "Previous step", nextStep: "Next step", mute: "Mute", unmute: "Unmute",
      volume: "Volume", speed: "Speed", fullscreen: "Fullscreen", exitFullscreen: "Exit fullscreen", seek: "Seek",
      aboutTitle: "We learn with our hands",
      about: [
        "Robotism is not about memorising theory and forgetting it. We build real projects you can hold.",
        "You start with a first simple circuit that comes alive in front of you, then move on to a smart voice assistant, smart home systems and drones.",
        "We go step by step: planning and electronic design, then code and soldering, all the way to the finished product."
      ],
      aboutSteps: ["Planning", "Electronic design", "Programming", "Soldering", "Final build"],
      start: "Start with Smart Home",
      login: "Sign in", signup: "Create account", name: "Name", email: "Email",
      password: "Password", newPassword: "New password", forgot: "Forgot password?",
      resetTitle: "Reset password", sendReset: "Send reset link", backToLogin: "Back to sign in",
      savePassword: "Save password", google: "Continue with Google", or: "or", logout: "Sign out",
      signedIn: "You are signed in",
      sbOff: "Supabase is ready to be switched on: add your keys in config.js. Nothing is saved right now.",
      sbLoadError: "Could not reach Supabase. Check your connection and keys.",
      googleOff: "Google sign-in is not switched on yet. Please use your email for now.",
      needServer: "This works on the published website, not from a local file.",
      checkEmail: "Check your email to finish.", done: "Done.", wait: "One moment…"
    }
  }
};
