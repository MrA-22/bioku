export const projectsData = [
  {
    id: "vr-home-design",
    name: "VR Home Design",
    desc: "Game virtual reality untuk visualisasi desain interior rumah.",
    descEn: "Virtual reality game for visualizing interior home design.",
    section: "game",
    featured: true,
    year: "2025",
    role: "Game Developer & VR Designer",
    roleEn: "Game Developer & VR Designer",
    tech: ["Unity", "C#", "VR"],
    caseStudy: {
      challenge: {
        id: "Membuat pengalaman eksplorasi interior rumah terasa nyata dan nyaman di headset VR tanpa membuat pengguna pusing.",
        en: "Making interior home exploration feel realistic and comfortable in VR without causing motion discomfort.",
      },
      solution: {
        id: "Merancang navigasi berbasis VR yang stabil, pencahayaan interior terukur, serta alur menu utama dan tutorial yang ringkas.",
        en: "Designed stable VR navigation, balanced interior lighting, and a clear main menu and onboarding flow.",
      },
      highlights: {
        id: [
          "Eksplorasi ruangan rumah dalam sudut pandang virtual reality.",
          "Antarmuka menu utama dan panduan interaksi yang mudah dipahami.",
          "Fokus pada kenyamanan navigasi dan visual tata ruang.",
        ],
        en: [
          "First-person room exploration in virtual reality.",
          "Clear main menu and interaction guidance.",
          "Focused on navigation comfort and spatial layout clarity.",
        ],
      },
    },
    images: [
      {
        url: "/images/VrHD/mainmenu.png",
        desc: "MainMenu VR Home Design",
        descEn: "VR Home Design Main Menu",
      },
    ],
    videos: [],
  },
  {
    id: "android-app-demo",
    name: "Kasir Pro",
    desc: "Aplikasi kasir profesional untuk menunjang usaha anda.",
    descEn: "Professional point-of-sale Android app built to support small businesses.",
    section: "web",
    badge: "Android Kotlin App",
    year: "2026",
    role: "Android Developer",
    roleEn: "Android Developer",
    uiClone: "kasir-pro",
    apkUrl: "https://github.com/MrA-22/Kasir_pro/releases/download/KasirProNew/Kasir.Pro.apk",
    repoUrl: "https://github.com/MrA-22/Kasir_pro",
    cover: "/images/kasir-pro/Screenshot_20261124-101111_Kasir Pro.png",
    tech: ["Kotlin", "Android"],
    caseStudy: {
      challenge: {
        id: "Pemilik usaha kecil butuh proses transaksi cepat, pencatatan rapi, dan struk yang praktis langsung dari ponsel Android.",
        en: "Small business owners needed fast checkout, tidy records, and practical receipts straight from an Android phone.",
      },
      solution: {
        id: "Membangun aplikasi Android native dengan Kotlin lengkap dengan pengelolaan produk, pembayaran tunai/QRIS, struk digital, dan laporan transaksi.",
        en: "Built a native Kotlin Android app featuring product management, cash/QRIS checkout, digital receipts, and transaction reports.",
      },
      highlights: {
        id: [
          "Mendukung alur kasir tunai dan QRIS beserta hitung kembalian otomatis.",
          "Cetak/bagikan struk digital dan ringkasan laporan transaksi.",
          "Dapat dicoba langsung lewat simulasi Android interaktif di halaman ini.",
        ],
        en: [
          "Supports cash and QRIS checkout with automatic change calculation.",
          "Digital receipts and concise transaction reporting.",
          "Try it directly via the interactive Android simulation on this page.",
        ],
      },
    },
    images: [],
    videos: [],
  },
  {
    id: "websis",
    name: "WebSIS",
    desc: "Sistem informasi sekolah berbasis web dengan dashboard, panel admin, dan profil guru.",
    descEn: "Web-based school information system with dashboard, admin panel, and teacher profiles.",
    section: "web",
    year: "2024",
    role: "Full-stack Web Developer",
    roleEn: "Full-stack Web Developer",
    tech: ["HTML", "CSS", "JavaScript", "Node.js"],
    cover: "/images/WebSIS/dashboard.png",
    caseStudy: {
      challenge: {
        id: "Data sekolah dan profil pengajar sering tersebar sehingga sulit diakses dengan cepat oleh admin maupun pengguna.",
        en: "School data and teacher profiles were often scattered, making quick lookup and management difficult for staff.",
      },
      solution: {
        id: "Menyatukan pengelolaan dalam satu portal web dengan halaman login terpisah, dashboard ringkasan, panel admin, dan halaman profil guru.",
        en: "Unified management inside a single web portal with dedicated login, summary dashboard, admin panel, and teacher profile views.",
      },
      highlights: {
        id: [
          "Halaman autentikasi login terstruktur sebelum masuk ke sistem.",
          "Dashboard ringkasan informasi dan panel kontrol admin.",
          "Halaman profil guru yang rapi dan mudah dinavigasi.",
        ],
        en: [
          "Structured login portal protecting internal views.",
          "Overview dashboard and centralized admin control panel.",
          "Clean, easy-to-browse teacher profile pages.",
        ],
      },
    },
    images: [
      {
        url: "/images/WebSIS/dashboard.png",
        desc: "Dashboard utama WebSIS",
        descEn: "WebSIS main dashboard",
      },
      {
        url: "/images/WebSIS/adminpanel.png",
        desc: "Panel admin pengelolaan data",
        descEn: "Admin data management panel",
      },
      {
        url: "/images/WebSIS/loginaprt.png",
        desc: "Halaman login sistem",
        descEn: "System login screen",
      },
      {
        url: "/images/WebSIS/profilguru.png",
        desc: "Halaman profil guru",
        descEn: "Teacher profile page",
      },
    ],
    videos: [],
  },
  {
    id: "webdemo-mrapro",
    name: "Web Demo Portal",
    desc: "Demo web interaktif yang bisa dijalankan langsung di dalam frame Android maupun desktop.",
    descEn: "Interactive web demo portal runnable directly inside an Android or desktop preview frame.",
    section: "web",
    year: "2025",
    role: "Frontend Web Developer",
    roleEn: "Frontend Web Developer",
    demoUrl: "https://webdemo.mrapro.site",
    tech: ["React", "Tailwind CSS", "JavaScript"],
    caseStudy: {
      challenge: {
        id: "Calon klien sering ingin melihat bagaimana tampilan web bekerja di layar ponsel maupun desktop tanpa harus membuka banyak perangkat.",
        en: "Prospective clients often want to inspect how a site behaves on both mobile and desktop without switching devices.",
      },
      solution: {
        id: "Menyediakan portal demo terintegrasi dengan tombol pindah mode Android/Desktop dan pratinjau langsung di browser.",
        en: "Provided an embedded demo portal with instant Android/Desktop viewport toggles right inside the browser.",
      },
      highlights: {
        id: [
          "Pindah cepat antara tampilan frame Android dan layar desktop.",
          "Memuat situs demo langsung dengan indikator loading.",
          "Opsi membuka demo penuh di tab baru.",
        ],
        en: [
          "Quick toggle between Android phone and desktop browser frames.",
          "Live iframe preview with built-in loading state.",
          "One-click link to launch the full demo in a new tab.",
        ],
      },
    },
    images: [],
    videos: [],
  },
  {
    id: "whatsapp-bot",
    name: "WhatsApp Bot",
    desc: "Bot WhatsApp serbaguna dengan beragam fitur otomatis dan downloader.",
    descEn: "Multipurpose WhatsApp bot with automation commands and media downloader tools.",
    section: "web",
    year: "2023",
    role: "Backend Developer",
    roleEn: "Backend Developer",
    botNumber: "6287894991151",
    tech: ["Node.js", "JavaScript", "REST API"],
    caseStudy: {
      challenge: {
        id: "Pengguna chat sehari-hari sering membutuhkan utilitas cepat seperti unduh media atau akses menu info tanpa meninggalkan WhatsApp.",
        en: "Everyday users wanted quick utilities like media downloads and command menus without leaving WhatsApp.",
      },
      solution: {
        id: "Membuat bot berbasis Node.js dengan struktur perintah terorganisir, menu utama, daftar fitur lengkap, tutorial penggunaan, dan fitur downloader.",
        en: "Built a Node.js bot with organized command routing, main menu, full command index, onboarding tutorial, and media downloader.",
      },
      highlights: {
        id: [
          "Menu utama dan katalog semua perintah yang rapi.",
          "Panduan penggunaan singkat langsung lewat chat.",
          "Fitur downloader terintegrasi lewat perintah teks.",
        ],
        en: [
          "Well-organized main menu and full command catalog.",
          "Built-in usage tutorial delivered inside chat.",
          "Integrated downloader triggered by simple text commands.",
        ],
      },
    },
    images: [
      {
        url: "/images/Wabot/menu.jpeg",
        desc: "Tampilan menu utama bot",
        descEn: "Bot main menu view",
      },
      {
        url: "/images/Wabot/allmenu.jpeg",
        desc: "Tampilan semua fitur bot",
        descEn: "All bot features listing",
      },
      {
        url: "/images/Wabot/tutorial.jpeg",
        desc: "Fitur tutorial bot",
        descEn: "Bot tutorial feature",
      },
      {
        url: "/images/Wabot/downloader.jpeg",
        desc: "Fitur downloader",
        descEn: "Downloader feature",
      },
    ],
    videos: [],
  },
  {
    id: "pirate-osam",
    name: "Pirate OSAM",
    desc: "Game sederhana dengan mekanisme misi serta pertarungan ringan.",
    descEn: "Casual adventure game featuring mission objectives and light combat mechanics.",
    section: "game",
    year: "2024",
    role: "Game Developer",
    roleEn: "Game Developer",
    tech: ["Unity", "C#"],
    caseStudy: {
      challenge: {
        id: "Merancang alur misi bertema bajak laut yang ringkas namun tetap terasa seru untuk dimainkan dari awal sampai selesai.",
        en: "Designing a compact pirate-themed mission loop that still feels engaging and rewarding from start to finish.",
      },
      solution: {
        id: "Mengimplementasikan sistem misi bertahap dan mekanisme pertarungan ringan di Unity menggunakan skrip C# yang modular.",
        en: "Implemented staged mission logic and light combat systems in Unity using modular C# gameplay scripts.",
      },
      highlights: {
        id: [
          "Mekanisme misi bertahap sebagai inti progres pemain.",
          "Pertarungan ringan yang responsif dan mudah dipelajari.",
          "Struktur skrip gameplay C# yang mudah dikembangkan.",
        ],
        en: [
          "Staged mission objectives driving player progression.",
          "Responsive, easy-to-pick-up light combat loop.",
          "Modular C# gameplay scripts built for iteration.",
        ],
      },
    },
    images: [],
    videos: [],
  },
]
