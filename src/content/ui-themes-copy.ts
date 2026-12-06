import type { ThemeCategoryId, ThemeTier, UiThemeId } from "./ui-themes";

/** Names and short descriptions of the 21 design themes, in both languages. */
export interface ThemeCopy {
  themes: Record<UiThemeId, { name: string; summary: string; bestFor: string }>;
  themeCategories: Record<ThemeCategoryId, string>;
  themeTiers: Record<ThemeTier, { label: string; hint: string }>;
}

export const THEME_COPY: Record<"en" | "id", ThemeCopy> = {
  en: {
    themes: {
      software: {
        name: "Software",
        summary: "Corporate tech: near-white canvas, electric blue accent, dark dividers.",
        bestFor: "SaaS, dashboards and business tools",
      },
      "modern-dark": {
        name: "Modern Dark",
        summary: "Clean, sharp dark mode for contemporary SaaS.",
        bestFor: "SaaS, AI products and developer tools",
      },
      financial: {
        name: "Financial",
        summary: "Premium dark scheme built for fintech, analytics and charts.",
        bestFor: "Fintech, reports and data-heavy products",
      },
      professional: {
        name: "Professional",
        summary: "Conventional, formal and clean; trust and credibility first.",
        bestFor: "Company profiles, services and B2B",
      },
      "swiss-minimalist": {
        name: "Swiss Minimalist",
        summary: "International Typographic Style: precise grid, pure minimalism.",
        bestFor: "Portfolios, studios and editorial sites",
      },
      monochrome: {
        name: "Monochrome",
        summary: "Ultra-minimal black and white with no decorative colour.",
        bestFor: "Reading-first and utility products",
      },
      bauhaus: {
        name: "Bauhaus",
        summary: "20th-century geometric functionalism: primary shapes and bold type.",
        bestFor: "Design, education and culture",
      },
      "art-deco": {
        name: "Art Deco",
        summary: "Dark retro luxury with geometric ornament and line work.",
        bestFor: "Hospitality, events and premium brands",
      },
      industrial: {
        name: "Industrial",
        summary: "Raw factory look: metal, concrete grey, strict grid, utilitarian parts.",
        bestFor: "Logistics, manufacturing and operations tools",
      },
      luxury: {
        name: "Luxury",
        summary: "High contrast, elegant serif type and generous white space.",
        bestFor: "High-end products and boutique brands",
      },
      newsprint: {
        name: "Newsprint",
        summary: "Imitates print media: paper cream, dense serif text, column layout.",
        bestFor: "Blogs, magazines and knowledge bases",
      },
      claymorphism: {
        name: "Claymorphism",
        summary: "Soft 3D clay look with pastel colour and thick inner shadows.",
        bestFor: "Consumer apps and friendly onboarding",
      },
      kinetic: {
        name: "Kinetic",
        summary: "Dynamic dark theme: illusion of motion, large expressive type.",
        bestFor: "Launch pages, events and creative studios",
      },
      botanical: {
        name: "Botanical",
        summary: "Plant palette (sage, foliage), calm organic and eco-friendly feel.",
        bestFor: "Wellness, sustainability and education",
      },
      organic: {
        name: "Organic",
        summary: "Hand-drawn feel: natural curves and earthy tones.",
        bestFor: "Food, craft and community brands",
      },
      cyberpunk: {
        name: "Cyberpunk",
        summary: "Dystopian future: deep dark ground with neon cyan, pink and purple.",
        bestFor: "Gaming, Web3 and entertainment",
      },
      terminal: {
        name: "Terminal",
        summary: "Green or white on black, like an old command-line console.",
        bestFor: "Developer tools and technical docs",
      },
      "neo-brutalism": {
        name: "Neo Brutalism",
        summary: "Extreme saturation, clashing layout, raw text and thick black borders.",
        bestFor: "Bold start-ups and creative tools",
      },
      "playful-geometric": {
        name: "Playful Geometric",
        summary: "Cheerful circles, triangles and squares in high-contrast colour.",
        bestFor: "Kids, learning and casual apps",
      },
      sketch: {
        name: "Sketch",
        summary: "Wireframe or blueprint look, as if drawn in pencil on white paper.",
        bestFor: "Prototypes, workshops and idea boards",
      },
      retro: {
        name: "Retro",
        summary: "70s to 80s nostalgia: muted mustard, brown and burnt orange.",
        bestFor: "Food, music and lifestyle brands",
      },
    },

    themeCategories: {
      saas: "Modern, finance and SaaS",
      minimal: "Minimal and architectural",
      media: "Depth, media and print",
      organic: "Organic and nature",
      creative: "Creative, nostalgia and gimmick",
    },

    themeTiers: {
      recommended: {
        label: "Recommended",
        hint: "Safe for daily work screens.",
      },
      available: {
        label: "Available",
        hint: "Readable and calm.",
      },
      concept: {
        label: "Concept",
        hint: "Expressive. Needs extra accessibility checks.",
      },
    },
  },
  id: {
    themes: {
      software: {
        name: "Software",
        summary: "Korporat teknologi: latar hampir putih, aksen biru elektrik, pembatas gelap.",
        bestFor: "SaaS, dashboard dan alat bisnis",
      },
      "modern-dark": {
        name: "Modern Dark",
        summary: "Dark mode bersih, tajam dan elegan untuk SaaS masa kini.",
        bestFor: "SaaS, produk AI dan alat developer",
      },
      financial: {
        name: "Financial",
        summary: "Skema gelap premium untuk fintech, analitik data dan grafik.",
        bestFor: "Fintech, laporan dan produk padat data",
      },
      professional: {
        name: "Professional",
        summary: "Konvensional, formal dan bersih; kepercayaan dan kredibilitas dulu.",
        bestFor: "Company profile, jasa dan B2B",
      },
      "swiss-minimalist": {
        name: "Swiss Minimalist",
        summary: "International Typographic Style: grid presisi, minimalisme murni.",
        bestFor: "Portofolio, studio dan situs editorial",
      },
      monochrome: {
        name: "Monochrome",
        summary: "Hitam-putih ultra minimal tanpa warna dekoratif.",
        bestFor: "Produk yang mengutamakan bacaan dan fungsi",
      },
      bauhaus: {
        name: "Bauhaus",
        summary: "Fungsionalisme geometri abad ke-20: bentuk dasar dan tipografi tebal.",
        bestFor: "Desain, pendidikan dan budaya",
      },
      "art-deco": {
        name: "Art Deco",
        summary: "Retro mewah bernuansa gelap dengan ornamen geometris dan garis.",
        bestFor: "Perhotelan, acara dan merek premium",
      },
      industrial: {
        name: "Industrial",
        summary: "Gaya pabrik mentah: warna logam, abu semen, grid tegas, elemen utilitarian.",
        bestFor: "Logistik, manufaktur dan alat operasional",
      },
      luxury: {
        name: "Luxury",
        summary: "Kontras tinggi, serif elegan dan white space luas.",
        bestFor: "Produk kelas atas dan merek butik",
      },
      newsprint: {
        name: "Newsprint",
        summary: "Meniru media cetak: krem kertas, serif padat, layout kolom.",
        bestFor: "Blog, majalah dan basis pengetahuan",
      },
      claymorphism: {
        name: "Claymorphism",
        summary: "3D seperti tanah liat empuk, warna pastel dan bayangan dalam tebal.",
        bestFor: "Aplikasi konsumen dan onboarding ramah",
      },
      kinetic: {
        name: "Kinetic",
        summary: "Tema gelap dinamis: ilusi gerak, tipografi besar yang ekspresif.",
        bestFor: "Halaman peluncuran, acara dan studio kreatif",
      },
      botanical: {
        name: "Botanical",
        summary: "Palet tumbuhan (sage, dedaunan), nuansa organik yang menenangkan.",
        bestFor: "Kesehatan, keberlanjutan dan pendidikan",
      },
      organic: {
        name: "Organic",
        summary: "Terasa digambar tangan: lengkung alami dan warna bumi.",
        bestFor: "Makanan, kerajinan dan merek komunitas",
      },
      cyberpunk: {
        name: "Cyberpunk",
        summary: "Masa depan distopia: latar gelap pekat, neon sian, pink dan ungu.",
        bestFor: "Game, Web3 dan hiburan",
      },
      terminal: {
        name: "Terminal",
        summary: "Hijau atau putih di atas hitam, seperti konsol command line jadul.",
        bestFor: "Alat developer dan dokumentasi teknis",
      },
      "neo-brutalism": {
        name: "Neo Brutalism",
        summary: "Warna jenuh ekstrem, layout bertabrakan, teks mentah, garis hitam tebal.",
        bestFor: "Start-up berani dan alat kreatif",
      },
      "playful-geometric": {
        name: "Playful Geometric",
        summary: "Lingkaran, segitiga dan kotak ceria berwarna kontras tinggi.",
        bestFor: "Anak, belajar dan aplikasi santai",
      },
      sketch: {
        name: "Sketch",
        summary: "Wireframe atau cetak biru, seperti digambar pensil di kertas putih.",
        bestFor: "Prototipe, workshop dan papan ide",
      },
      retro: {
        name: "Retro",
        summary: "Nostalgia 70-an sampai 80-an: mustard, cokelat dan oranye tua yang teredam.",
        bestFor: "Makanan, musik dan merek gaya hidup",
      },
    },

    themeCategories: {
      saas: "Modern, finansial dan SaaS",
      minimal: "Minimalis dan arsitektural",
      media: "Kedalaman, media dan cetak",
      organic: "Organik dan alam",
      creative: "Kreatif, nostalgia dan gimmick",
    },

    themeTiers: {
      recommended: {
        label: "Direkomendasikan",
        hint: "Aman untuk layar kerja harian.",
      },
      available: {
        label: "Tersedia",
        hint: "Terbaca dan tenang.",
      },
      concept: {
        label: "Konsep",
        hint: "Ekspresif. Butuh pemeriksaan aksesibilitas ekstra.",
      },
    },
  },
};
