import { materials } from './materials.js';

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

/**
 * 1) Buat project di Firebase Console
 * 2) Enable Authentication -> Sign-in method -> Google
 * 3) Copy Firebase config ke object di bawah ini
 */
const firebaseConfig = {
  apiKey: "AIzaSyDtIfzZZfVOCrdoiRLj_TryAggVO7k04lo",
  authDomain: "arbs-project.firebaseapp.com",
  projectId: "arbs-project",
  storageBucket: "arbs-project.firebasestorage.app",
  messagingSenderId: "269381081080",
  appId: "1:269381081080:web:69296f8df429b3af37a80d",
  measurementId: "G-RXK7Z973LX"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

const $app = document.getElementById('app');

const state = {
  user: null,
  route: parseRoute(location.hash),
  videoUrl: "./video/edukasi.mp4", 
};

window.addEventListener('hashchange', () => {
  state.route = parseRoute(location.hash);
  render();
});

function parseRoute(hash) {
  const clean = (hash || '#/login').replace('#', '');
  const [path, query] = clean.split('?');
  const parts = path.split('/').filter(Boolean);
  const q = Object.fromEntries(new URLSearchParams(query || ''));
  return { parts, q };
}

function nav(to) {
  location.hash = to;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function layout(content) {
  const isLogin = state.route.parts[0] === 'login';  // Menyaring halaman login

  // Hanya tampilkan konten tanpa header dan footer jika di halaman login
  if (isLogin) {
    return `
      <div class="min-h-screen bg-slate-950 text-white relative overflow-hidden">
        ${content}
      </div>
    `;
  }

  const userChip = state.user ? `
    <div class="flex items-center gap-3">
      <img class="h-9 w-9 rounded-full" src="${escapeHtml(state.user.photoURL || '')}" alt="">
      <div class="leading-tight">
        <div class="text-sm font-semibold">${escapeHtml(state.user.displayName || 'User')}</div>
        <div class="text-xs text-slate-500">${escapeHtml(state.user.email || '')}</div>
      </div>
    </div>
  ` : '';

  const topbar = state.user ? `
    <div class="sticky top-0 z-10 border-b bg-black/50 backdrop-blur">
      <div class="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button class="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
            Tele-Edukasi
          </button>
          <span class="text-xs text-slate-500">ARBs & Diabetes</span>
        </div>
        <div class="flex items-center gap-4">
          ${userChip}
          <button class="rounded-xl px-3 py-2 text-sm font-semibold bg-slate-900 text-white hover:opacity-90" onclick="window.__logout()">
            Keluar
          </button>
        </div>
      </div>
    </div>
  ` : '';

  // Kembalikan layout dengan header dan footer hanya jika bukan halaman login
  return `${topbar}<main class="mx-auto max-w-5xl px-4 py-6">${content}</main>`;
}

window.__nav = (to) => nav(to);
window.__login = async () => {
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    alert("Login gagal: " + (e?.message || e));
    console.error(e);
  }
};
window.__logout = async () => {
  await signOut(auth);
};

onAuthStateChanged(auth, (user) => {
  state.user = user;
  // routing guard
  if (!user) {
    nav('#/login');
  } else {
    const p0 = state.route.parts[0];
    if (!p0 || p0 === 'login') nav('#/dashboard');
  }
  render();
});

window.__scrollTo = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

function viewLogin() {
  return `
    <!-- Glow background -->
    <div class="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-green-300/25 blur-3xl"></div>
    <div class="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-blue-400/25 blur-3xl"></div>

    <!-- NAVBAR -->
    <div class="sticky top-0 z-20 border-b border-white/10 bg-slate-950/60 backdrop-blur">
      <div class="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <button class="flex items-center gap-3" onclick="window.__scrollTo('hero')">
          <img src="./logo.png" alt="ARBs Diabetes Care" class="h-9 w-auto" />
          <span class="font-extrabold tracking-tight">ARBs Diabetic Care</span>
        </button>

        <div class="hidden md:flex items-center gap-8 text-sm">
          <button class="hover:text-blue-300 transition" onclick="window.__scrollTo('hero')">Beranda</button>
          <button class="hover:text-blue-300 transition" onclick="window.__scrollTo('about')">Tentang Kami</button>
          <button class="hover:text-blue-300 transition" onclick="window.__scrollTo('contact')">Kontak Kami</button>
        </div>

        <button class="rounded-2xl bg-blue-500 px-4 py-2 text-sm font-semibold hover:bg-blue-400 transition"
          onclick="window.__login()">
          Login Google
        </button>
      </div>
    </div>

    <!-- HERO -->
    <section id="hero" class="relative mx-auto max-w-6xl px-6 pt-14 pb-16">
      <div class="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <div class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/80 anim-fadeup delay-100">
            Tele-Edukasi • ARBs & Diabetes
          </div>

          <h1 class="mt-5 text-4xl font-black tracking-tight sm:text-5xl anim-fadeup delay-200">
          Edukasi ARBs untuk Pasien Diabetes,
          <span class="text-blue-300 anim-fadeup delay-300">ringkas dan terstruktur</span>.
          </h1>

          <p class="mt-4 text-white/75 leading-relaxed anim-fadeup delay-450">
          Akses 8 materi edukasi + 1 video MP4. Masuk dengan Google untuk membuka dashboard belajar.
          </p>

          <div class="mt-8 flex flex-wrap gap-3 anim-fadeup delay-600">
            <button class="rounded-2xl bg-blue-500 px-5 py-3 font-semibold hover:bg-blue-400 transition"
              onclick="window.__login()">
              Login dengan Google
            </button>
            <button class="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 font-semibold hover:bg-white/10 transition"
              onclick="window.__scrollTo('about')">
              Tentang Kami ↓
            </button>
          </div>
        </div>

      <div class="flex justify-center">
        <img src="gambar dokter.png" 
          alt="Login with Google" 
          class="cursor-pointer" 
          style="width:350px; height:auto;
                 animation: fadeInZoomBounce 0.7s ease-out both,
                 floating 3.2s ease-in-out infinite 0.7s;"
      </div>
    </div>
  </div>
    </section>

    <!-- ABOUT -->
    <section id="about" class="mx-auto max-w-6xl px-6 py-16 border-t border-white/10">
      <h2 class="text-2xl font-black tracking-tight">Tentang Kami</h2>
      <div class="mt-3 text-white/75 leading-relaxed space-y-4">
        <p>ARBs Diabetic Care.com adalah platform edukasi kesehatan yang berfokus pada pemanfaatan terapi ARBs dalam perawatan Diabetes Melitus Tipe 2.</p>
        <p>Kami menyediakan informasi terpercaya mengenai fungsi ARBs dalam mengontrol tekanan darah sekaligus melindungi ginjal dan jantung dari komplikasi diabetes.</p>
        <p>Selain artikel informatif, kami juga menyediakan video edukasi mengenai pemanfaatan terapi ARBs dalam perawatan Diabetes Melitus Tipe 2 untuk memudahkan pemahaman pengguna.</p>
        <p>Melalui platform ini, masyarakat dapat memahami cara penggunaan, efek samping, serta pentingnya pemantauan terapi secara rutin.</p>
        <p>ARBs Diabetic Care.com hadir sebagai sumber informasi berbasis ilmiah yang mendukung pengelolaan diabetes yang lebih aman, efektif, dan berkelanjutan.</p>
      </div>

      <div class="mt-6 grid gap-4 md:grid-cols-3">
        <div class="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div class="font-extrabold">Ringkas</div>
          <div class="mt-1 text-sm text-white/70">Materi singkat, jelas, dan mudah dipahami.</div>
        </div>
        <div class="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div class="font-extrabold">Terstruktur</div>
          <div class="mt-1 text-sm text-white/70">8 topik edukasi + 1 video MP4.</div>
        </div>
        <div class="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div class="font-extrabold">Akses Mudah</div>
          <div class="mt-1 text-sm text-white/70">Cukup login Google, bisa dari HP/laptop.</div>
        </div>
      </div>
    </section>

    <!-- CONTACT -->
    <section id="contact" class="mx-auto max-w-6xl px-6 py-16 border-t border-white/10">
  <h2 class="text-2xl font-black tracking-tight">Kontak Kami</h2>

  <p class="mt-4 text-white/75 leading-relaxed">
    Apakah Anda memerlukan bantuan atau memiliki pertanyaan tentang layanan kami? Jangan ragu untuk menghubungi kami.
    Tim kami siap memberikan solusi terbaik dan informasi yang Anda butuhkan terkait edukasi terapi ARBs dalam perawatan
    Diabetes Melitus Tipe 2.
  </p>

  <div class="mt-8 space-y-4">
    <div class="flex items-start gap-4">
      <div class="mt-1 text-xl">📍</div>
      <div>
        <div class="font-extrabold">Alamat:</div>
        <div class="text-white/75">Jl. Kartini No. 11A</div>
      </div>
    </div>

    <div class="flex items-start gap-4">
      <div class="mt-1 text-xl">📞</div>
      <div>
        <div class="font-extrabold">Hubungi Kami:</div>
        <div class="text-white/75">0298324861</div>
      </div>
    </div>

    <div class="flex items-start gap-4">
      <div class="mt-1 text-xl">📧</div>
      <div>
        <div class="font-extrabold">Email:</div>
        <div class="text-white/75">arbsdiabeticcare.com</div>
      </div>
    </div>
  </div>

  <p class="mt-8 text-white/75 leading-relaxed">
    Kami siap membantu Anda mendapatkan informasi yang akurat dan terpercaya demi pengelolaan diabetes yang lebih optimal.
  </p>

  <div class="mt-10 text-center text-xs text-white/50">
    © ${new Date().getFullYear()} ARBs Tele-Edukasi
  </div>
</section>
  </div>`;
}

function cardMenu({ title, subtitle, href, badge = "", icon = "📘" }) {
  return `
  <a href="${href}"
     class="group relative overflow-hidden rounded-3xl border border-slate-200 bg-blue-300 p-6 shadow-sm
            transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-slate-300">

    <div class="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-blue-600/10 blur-2xl opacity-0 group-hover:opacity-100 transition"></div>

    <div class="flex items-start gap-4">
      <div class="shrink-0 h-12 w-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-xl
                  shadow-sm group-hover:scale-[1.03] transition">
        ${icon}
      </div>

      <div class="min-w-0 flex-1">
        <div class="flex items-start justify-between gap-3">
          <div class="text-lg font-extrabold leading-snug text-slate-900">
            ${escapeHtml(title ?? "")}
          </div>

          ${badge ? `
            <div class="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
              ${escapeHtml(badge)}
            </div>
          ` : ``}
        </div>

        <div class="mt-1 text-sm text-slate-600">
          ${escapeHtml(subtitle ?? "")}
        </div>

        <div class="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
          Buka
          <span class="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
        </div>
      </div>
    </div>
  </a>`;
}

function viewDashboard() {
  const iconByIndex = ["📘","🧠","💊","⚠️","🩺","⛔","🚫","👩‍⚕️"]; // 1–8

  const cards = materials.map((m, idx) =>
    cardMenu({
      title: `${idx + 1}. ${m.title}`,
      subtitle: "Materi edukasi ringkas dan terstruktur",
      href: `#/materi?id=${encodeURIComponent(m.id)}`,
      badge: "Materi",
      icon: iconByIndex[idx] || "📘",
    })
  ).join("");

  const videoCard = cardMenu({
    title: "9. Video Edukasi",
    subtitle: "Tonton video MP4 edukasi",
    href: "#/video",
    badge: "Video",
    icon: "🎬",
  });

  return layout(`

    <div class="rounded-3xl border border-slate-200 bg-blue-300 p-6 shadow-sm">
      <div class="flex items-end justify-between gap-4">
        <div>
          <div class="text-sm font-semibold text-slate-500">Tele-Edukasi</div>
          <div class="mt-1 text-3xl font-black tracking-tight text-slate-900">Dashboard</div>
          <div class="mt-1 text-slate-600">Pilih materi edukasi atau video.</div>
        </div>

        <button class="rounded-2xl px-4 py-2.5 text-sm font-semibold border border-slate-200 bg-white hover:bg-slate-50"
                onclick="window.__nav('#/about')">
          Tentang
        </button>
      </div>
    </div>

    <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      ${cards}
      ${videoCard}
    </div>

  `);
}

function renderBlocks(blocks) {
  return blocks.map((b) => {
    if (b.type === 'p') {
      return `<p class="mt-3 leading-relaxed text-slate-800">${escapeHtml(b.text)}</p>`;
    }
    if (b.type === 'bullets') {
      const items = b.items.map(it => `<li class="mt-1">${escapeHtml(it)}</li>`).join('');
      return `
        <div class="mt-5">
          <div class="font-bold">${escapeHtml(b.title)}</div>
          <ul class="mt-2 list-disc pl-5 text-slate-800">${items}</ul>
        </div>
      `;
    }
    if (b.type === 'callout') {
      const base = b.kind === 'warning'
        ? 'border-amber-200 bg-amber-50 text-amber-900'
        : 'border-blue-200 bg-blue-50 text-blue-900';
      return `<div class="mt-5 rounded-2xl border ${base} p-4 text-sm leading-relaxed">${escapeHtml(b.text)}</div>`;
    }
    return '';
  }).join('');
}

function viewMateri() {
  const id = state.route.q.id;
  const m = materials.find(x => x.id === id) || materials[0];

  // Menentukan apakah materi ini adalah "Pengertian ARBs" atau "Cara Mengatasi & Pemantauan"
  const isPengertianArbsPage = m.title === 'Pengertian ARBs';  // Point 1
  const isCaraMengatasiPage = m.title === 'Cara Mengatasi & Pemantauan';  // Point 5
  const isFungsiArbsPadaPasienDiabetesPage = m.title === 'Fungsi ARBs pada Pasien Diabetes'; // Point 2
  const isCaraPenggunaanARBs = m.title === 'Cara Penggunaan ARBs'; // Point 3
  const isEfekSampingARBs = m.title === 'Efek Samping ARBs'; // Point 4
  const isKontraindikasiARBs = m.title === 'Kontraindikasi ARBs'; // Point 6
  const isHalyangPerluDihindari = m.title === 'Hal yang Perlu Dihindari'; // Point 7
  const isPeranPerawatdalamTerapiARBs = m.title === 'Peran Perawat dalam Terapi ARBs'; // Point 8

  return layout(`
    <div class="flex items-start justify-between gap-4">
      <div>
        <div class="text-xs text-slate-500">Materi Edukasi</div>
        <div class="text-2xl font-black tracking-tight">${escapeHtml(m.title)}</div>
      </div>
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        ← Kembali
      </button>
    </div>

    <div class="mt-6 rounded-3xl border bg-blue-300 p-6 shadow-sm">
      ${renderBlocks(m.blocks)}

      <!-- Tampilkan gambar di "Pengertian ARBs" (Point 1) -->
      ${isPengertianArbsPage ? `
    <!-- Card utama -->
    <section class="mt-8 rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10">
      <!-- Top row: deskripsi + progress -->
      <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
        <div class="max-w-3xl">
          <p class="text-slate-800 leading-relaxed text-lg">
            <span class="font-semibold">ARBs (Angiotensin II Receptor Blockers)</span> adalah golongan obat antihipertensi
            yang bekerja dengan menghambat kerja hormon angiotensin II sehingga pembuluh darah menjadi lebih relaks dan
            tekanan darah menurun.
          </p>

          <!-- Quick Facts -->
          <div class="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="rounded-2xl bg-white/35 border border-white/40 p-4">
              <p class="text-xs text-slate-700">Golongan</p>
              <p class="font-bold text-slate-900">Antihipertensi</p>
            </div>
            <div class="rounded-2xl bg-white/35 border border-white/40 p-4">
              <p class="text-xs text-slate-700">Target</p>
              <p class="font-bold text-slate-900">Reseptor AT1</p>
            </div>
            <div class="rounded-2xl bg-white/35 border border-white/40 p-4">
              <p class="text-xs text-slate-700">Efek</p>
              <p class="font-bold text-slate-900">Tekanan darah turun</p>
            </div>
          </div>
        </div>

        <!-- Progress (contoh: materi 7/8, bisa kamu ubah) -->
        <div class="rounded-2xl bg-white/35 border border-white/40 px-5 py-4 w-full md:w-[220px]">
          <p class="text-sm text-slate-700">Materi</p>
          <p class="text-xl font-extrabold text-slate-900">1 / 8</p>
          <div class="mt-3 h-2 w-full rounded-full bg-white/40 overflow-hidden">
            <div class="h-full w-[12.5%] bg-slate-900/70 rounded-full"></div>
          </div>
        </div>
      </div>

      <!-- Body: 2 kolom -->
      <div class="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Kiri: Cara kerja -->
        <div class="lg:col-span-2">
          <h2 class="text-2xl font-extrabold text-slate-900">Cara Kerja (ringkas)</h2>

          <div class="mt-4 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div class="rounded-2xl bg-white/35 border border-white/40 p-4">
              <div class="text-2xl">🧬</div>
              <p class="mt-2 font-bold text-slate-900">Angiotensin II</p>
              <p class="text-sm text-slate-700">Memicu penyempitan pembuluh.</p>
            </div>
            <div class="rounded-2xl bg-white/35 border border-white/40 p-4">
              <div class="text-2xl">🛡️</div>
              <p class="mt-2 font-bold text-slate-900">Reseptor diblok</p>
              <p class="text-sm text-slate-700">ARBs menghambat reseptor AT1.</p>
            </div>
            <div class="rounded-2xl bg-white/35 border border-white/40 p-4">
              <div class="text-2xl">🩸</div>
              <p class="mt-2 font-bold text-slate-900">Pembuluh relaks</p>
              <p class="text-sm text-slate-700">Aliran darah lebih lancar.</p>
            </div>
            <div class="rounded-2xl bg-white/35 border border-white/40 p-4">
              <div class="text-2xl">📉</div>
              <p class="mt-2 font-bold text-slate-900">Tekanan turun</p>
              <p class="text-sm text-slate-700">Tekanan darah lebih terkontrol.</p>
            </div>
          </div>

          <!-- Contoh obat -->
          <h2 class="mt-8 text-2xl font-extrabold text-slate-900">Contoh Obat ARBs</h2>

          <div class="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <!-- NOTE: Sesuaikan src dengan file gambar kamu -->
            <div class="rounded-2xl bg-white/35 border border-white/40 p-3 hover:bg-white/45 transition">
              <div class="aspect-square rounded-xl bg-white/55 grid place-items-center overflow-hidden">
                <img src="losartan.jpeg" alt="Losartan" class="w-full h-full object-contain p-2" />
              </div>
              <p class="mt-3 font-bold text-center text-slate-900">Losartan</p>
            </div>

            <div class="rounded-2xl bg-white/35 border border-white/40 p-3 hover:bg-white/45 transition">
              <div class="aspect-square rounded-xl bg-white/55 grid place-items-center overflow-hidden">
                <img src="valsartan.jpeg" alt="Valsartan" class="w-full h-full object-contain p-2" />
              </div>
              <p class="mt-3 font-bold text-center text-slate-900">Valsartan</p>
            </div>

            <div class="rounded-2xl bg-white/35 border border-white/40 p-3 hover:bg-white/45 transition">
              <div class="aspect-square rounded-xl bg-white/55 grid place-items-center overflow-hidden">
                <img src="candesartan.jpeg" alt="Candesartan" class="w-full h-full object-contain p-2" />
              </div>
              <p class="mt-3 font-bold text-center text-slate-900">Candesartan</p>
            </div>

            <div class="rounded-2xl bg-white/35 border border-white/40 p-3 hover:bg-white/45 transition">
              <div class="aspect-square rounded-xl bg-white/55 grid place-items-center overflow-hidden">
                <img src="telmisartan.jpeg" alt="Telmisartan" class="w-full h-full object-contain p-2" />
              </div>
              <p class="mt-3 font-bold text-center text-slate-900">Telmisartan</p>
            </div>

            <div class="rounded-2xl bg-white/35 border border-white/40 p-3 hover:bg-white/45 transition">
              <div class="aspect-square rounded-xl bg-white/55 grid place-items-center overflow-hidden">
                <img src="irbesartan.jpeg" alt="Irbesartan" class="w-full h-full object-contain p-2" />
              </div>
              <p class="mt-3 font-bold text-center text-slate-900">Irbesartan</p>
            </div>
          </div>
        </div>

        <!-- Kanan: Ilustrasi + ringkasan -->
        <aside class="rounded-2xl bg-white/25 border border-white/40 p-6">
          <div class="rounded-2xl bg-white/30 border border-white/40 p-4 flex items-center justify-center">
            <!-- ilustrasi dokter + checklist (pakai file kamu) -->
            <img src="materi 7.png" alt="Ilustrasi Dokter & Checklist Obat"
                 class="w-[240px] h-auto img-float" />
          </div>

          <div class="mt-5 rounded-2xl bg-white/35 border border-white/40 p-5">
            <h3 class="text-xl font-extrabold text-slate-900">Ringkasan Cepat</h3>
            <ul class="mt-3 text-slate-800 space-y-2">
              <li>• ARBs menghambat angiotensin II (AT1).</li>
              <li>• Membantu pembuluh darah lebih relaks.</li>
              <li>• Tekanan darah menjadi lebih terkontrol.</li>
            </ul>
          </div>

          <div class="mt-4 rounded-2xl bg-slate-900/10 border border-white/40 p-5">
            <h3 class="text-xl font-extrabold text-slate-900">Tips</h3>
            <p class="mt-2 text-slate-800 leading-relaxed">
              Simpan daftar obat di HP agar mudah ditunjukkan saat kontrol.
            </p>
          </div>
        </aside>
      </div>
    </section>
      ` : ''}

      <!-- Tampilkan gambar di "Cara Mengatasi & Pemantauan" (Point 5) -->
      ${isCaraMengatasiPage ? `
        <section class="rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10">

      <!-- TOP: badge + judul (kiri) + progress (kanan) -->
      <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div class="flex-1">
          <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/35 border border-white/40 text-slate-800">
            Materi Edukasi • ARBs
          </span>

          <h1 class="mt-4 text-5xl font-extrabold text-slate-900 leading-tight">
            Keamanan Terapi & Kapan Konsultasi
          </h1>

          <p class="mt-3 text-slate-800 text-lg leading-relaxed max-w-3xl">
            Untuk menjaga keamanan terapi ARBs, pemantauan rutin diperlukan. Pasien tidak boleh menghentikan obat sendiri
            meskipun merasa bosan atau muncul keluhan ringan.
          </p>
        </div>

        <!-- Progress Materi (Materi 4/8 = 50%) -->
        <div class="shrink-0">
          <div class="rounded-3xl bg-white/25 border border-white/40 px-8 py-7 w-[190px]">
            <p class="text-slate-700 text-lg">Materi</p>
            <p id="materiText" class="mt-1 text-3xl font-extrabold text-slate-900">5 / 8</p>

            <div class="mt-4 h-3 w-full rounded-full bg-white/40 overflow-hidden">
              <div id="materiBar" class="h-full bg-slate-900/70 rounded-full" style="width:57.14%"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- BODY GRID -->
      <div class="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">

        <!-- KIRI: Konten utama -->
        <div class="lg:col-span-2 space-y-6">

          <!-- Keamanan terapi (list jadi card, biar mirip foto 2) -->
          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <h2 class="text-2xl font-extrabold text-slate-900">
              Untuk menjaga keamanan terapi, perlu
            </h2>

            <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">🫘</div>
                  <div>
                    <p class="font-bold text-slate-900">Pemantauan fungsi ginjal</p>
                    <p class="text-slate-700 mt-1">Dilakukan secara berkala.</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">🧂</div>
                  <div>
                    <p class="font-bold text-slate-900">Pemeriksaan elektrolit</p>
                    <p class="text-slate-700 mt-1">Terutama kalium.</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">🍬</div>
                  <div>
                    <p class="font-bold text-slate-900">Pemantauan glukosa darah</p>
                    <p class="text-slate-700 mt-1">Cek rutin sesuai anjuran.</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">🏥</div>
                  <div>
                    <p class="font-bold text-slate-900">Kontrol rutin</p>
                    <p class="text-slate-700 mt-1">Ke fasilitas kesehatan.</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl bg-white/25 border border-white/40 p-5 md:col-span-2">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">✅</div>
                  <div>
                    <p class="font-bold text-slate-900">Kepatuhan minum obat</p>
                    <p class="text-slate-700 mt-1">Minum teratur, jangan berhenti tanpa konsultasi dokter.</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-5 rounded-2xl bg-white/35 border border-white/40 p-5">
              <p class="font-bold text-slate-900">Catatan penting</p>
              <p class="mt-1 text-slate-800 leading-relaxed">
                Pasien tidak boleh menghentikan obat sendiri meskipun merasa bosan atau muncul keluhan ringan.
              </p>
            </div>
          </div>

          <!-- Segera konsultasi jika muncul (gambar dipertahankan) -->
          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <h2 class="text-2xl font-extrabold text-slate-900">
              Segera konsultasi jika muncul
            </h2>

            <div class="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-5">
              <!-- Pusing berat -->
              <div class="rounded-2xl bg-white/25 border border-white/40 p-4 text-center hover:bg-white/35 transition">
                <div class="aspect-square rounded-2xl bg-white/50 overflow-hidden grid place-items-center">
                  <img src="pusing.jpg" alt="Pusing Berat" class="w-full h-full object-cover" />
                </div>
                <p class="mt-3 font-bold text-slate-900">Pusing Berat</p>
              </div>

              <!-- Lemes ekstrem -->
              <div class="rounded-2xl bg-white/25 border border-white/40 p-4 text-center hover:bg-white/35 transition">
                <div class="aspect-square rounded-2xl bg-white/50 overflow-hidden grid place-items-center">
                  <img src="lemas.jpg" alt="Lemes Ekstrem" class="w-full h-full object-cover" />
                </div>
                <p class="mt-3 font-bold text-slate-900">Lemes Ekstrem</p>
              </div>

              <!-- Bengkak wajah -->
              <div class="rounded-2xl bg-white/25 border border-white/40 p-4 text-center hover:bg-white/35 transition">
                <div class="aspect-square rounded-2xl bg-white/50 overflow-hidden grid place-items-center">
                  <img src="bengkak.jpg" alt="Bengkak Wajah" class="w-full h-full object-cover" />
                </div>
                <p class="mt-3 font-bold text-slate-900">Bengkak Wajah</p>
              </div>

              <!-- Urine sangat sedikit -->
              <div class="rounded-2xl bg-white/25 border border-white/40 p-4 text-center hover:bg-white/35 transition">
                <div class="aspect-square rounded-2xl bg-white/50 overflow-hidden grid place-items-center">
                  <img src="kencing'.jpg" alt="Jumlah Urine Sangat Sedikit" class="w-full h-full object-cover" />
                </div>
                <p class="mt-3 font-bold text-slate-900 leading-snug">
                  Jumlah Urine<br/>Sangat Sedikit
                </p>
              </div>
            </div>
          </div>

        </div>

        <!-- KANAN: Sidebar (tambahan seperti foto 2) -->
        <aside class="space-y-6">

          <!-- Panel ringkasan cepat -->
          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <p class="text-2xl font-extrabold text-slate-900">Ringkasan Cepat</p>
            <ul class="mt-3 list-disc pl-5 text-slate-800 space-y-1">
              <li>Pantau ginjal & elektrolit (kalium).</li>
              <li>Kontrol rutin dan patuh minum obat.</li>
              <li>Waspadai gejala berat dan segera konsultasi.</li>
            </ul>
          </div>

          <!-- Tips Praktis -->
          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <p class="text-2xl font-extrabold text-slate-900">Tips Praktis</p>
            <ul class="mt-3 list-disc pl-5 text-slate-800 space-y-1">
              <li>Pasang alarm minum obat harian.</li>
              <li>Catat tekanan darah dan gula darah.</li>
              <li>Bawa daftar obat saat kontrol.</li>
            </ul>
          </div>

          <!-- Reminder -->
          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <p class="text-sm text-slate-700">Reminder</p>
            <p class="mt-2 text-slate-900 font-bold">
              Jika muncul pusing berat, lemas ekstrem, bengkak wajah, atau urine sangat sedikit, segera konsultasi tenaga kesehatan.
            </p>
          </div>

          <!-- Intinya -->
          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <p class="text-2xl font-extrabold text-slate-900">Intinya</p>
            <p class="mt-2 text-slate-800 leading-relaxed">
              Keamanan terapi ARBs bergantung pada pemantauan rutin dan kepatuhan. Jangan hentikan obat sendiri tanpa konsultasi dokter.
            </p>
          </div>

        </aside>
      </div>
    </section>
      ` : ''}

      <!-- Fungsi Arbs Pada Pasien Diabetes" (Point 2) -->
      ${isFungsiArbsPadaPasienDiabetesPage ? `
       <div class="rounded-3xl bg-sky-200/80 border border-white/40 shadow-xl p-8 md:p-10">
          <!-- Header card -->
          <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/40 text-slate-800 text-sm">
                Materi Edukasi • ARBs
              </span>
              <h2 class="mt-3 text-2xl md:text-3xl font-extrabold text-slate-900">
                Manfaat ARBs pada pasien diabetes
              </h2>
              <p class="mt-2 text-slate-700 leading-relaxed max-w-2xl">
                ARBS merupakan lini pertama terapi pada pasien hipertensi dengan Diabetes Meliputi tipe II.
              </p>
            </div>

          <!-- Progress / info kecil -->
          <div class="rounded-2xl bg-white/35 border border-white/40 px-4 py-3 w-full md:w-auto">
            <p class="text-sm text-slate-700">Materi</p>
            <p class="text-lg font-bold text-slate-900">2 / 8</p>
            <div class="mt-2 h-2 w-full md:w-40 rounded-full bg-white/40 overflow-hidden">
              <div class="h-full w-[25%] bg-slate-900/70 rounded-full"></div>
            </div>
          </div>
        </div>

          <!-- Body -->
          <div class="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- KIRI: poin-poin -->
            <div class="md:col-span-2 space-y-4">
              <!-- Item -->
              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">📉</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Menurunkan tekanan darah
                    </h3>
                    <p class="mt-1 text-slate-700 leading-relaxed">
                      Membantu tekanan darah lebih terkontrol.
                    </p>
                  </div>
                </div>
              </div>

              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">🍬</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Tidak memberi efek metabolik
                    </h3>
                    <p class="mt-1 text-slate-700 leading-relaxed">
                      Lebih aman terhadap kontrol glukosa.
                    </p>
                  </div>
                </div>
              </div>

              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">🧪</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Membantu menjaga metabolisme glukosa
                  </h3>
                  <p class="mt-1 text-slate-700 leading-relaxed">
                    Mendukung kestabilan gula darah.
                  </p>
                </div>
              </div>
            </div>

              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">🫘</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Melindungi ginjal (nefropati diabetik)
                  </h3>
                  <p class="mt-1 text-slate-700 leading-relaxed">
                    Membantu menekan risiko kerusakan ginjal.
                  </p>
                </div>
              </div>
            </div>

               <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">💗</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Melindungi jantung
                  </h3>
                  <p class="mt-1 text-slate-700 leading-relaxed">
                    Mengurangi risiko kejadian kardiovaskular.
                  </p>
                </div>
              </div>
            </div>
            
              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">🧠</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Mengurangi risiko stroke
                  </h3>
                  <p class="mt-1 text-slate-700 leading-relaxed">
                    Membantu proteksi pembuluh darah otak.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- KANAN: ilustrasi + ringkasan -->
          <aside class="rounded-2xl bg-white/35 border border-white/40 p-6">
            <img src="materi 7.png" alt="Ilustrasi" class="w-full max-w-[220px] mx-auto mb-5 drop-shadow" />
            <div class="space-y-3">
              <div class="rounded-xl bg-white/40 p-4">
                <p class="font-bold text-slate-900">Tips Praktis</p>
                <ul class="mt-2 text-slate-700 text-sm space-y-1">
                  Catat tekanan darah & gula darah rutin, lalu konsultasikan saat kontrol.
                </ul>
              </div>

              <div class="rounded-xl bg-slate-900/10 p-4">
                <p class="font-bold text-slate-900">Intinya</p>
                <p class="mt-1 text-sm text-slate-700 leading-relaxed">
                  Jadi, ARBs bukan hanya menurunkan tensi, tetapi juga membantu mencegah komplikasi jantung dan ginjal pada pasien diabetes.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      ` : ''}

      <!-- CaraPenggunaanARBs" (Point 3) -->
      ${isCaraPenggunaanARBs ? `
        <!-- Card utama -->
      <section class="rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10">

      <!-- Top Row: Badge + Judul (kiri) dan Progress (kanan) -->
      <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div class="flex-1">
          <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/35 border border-white/40 text-slate-800">
            Materi Edukasi • ARBs
          </span>

          <h1 class="mt-4 text-5xl font-extrabold text-slate-900 leading-tight">
            Cara Penggunaan ARBs
          </h1>

          <p class="mt-3 text-slate-800 text-lg leading-relaxed max-w-3xl">
            Berikut panduan penggunaan ARBs yang umum. Ikuti anjuran dokter dan gunakan obat secara konsisten untuk hasil yang optimal.
          </p>
        </div>

        <!-- Progress Materi (materi 2/8) -->
        <div class="shrink-0">
          <div class="rounded-3xl bg-white/25 border border-white/40 px-8 py-7 w-[190px]">
            <p class="text-slate-700 text-lg">Materi</p>
            <p id="materiText" class="mt-1 text-3xl font-extrabold text-slate-900">3 / 8</p>

            <!-- versi bar seperti foto 2 -->
            <div class="mt-4 h-3 w-full rounded-full bg-white/40 overflow-hidden">
              <div id="materiBar" class="h-full bg-slate-900/70 rounded-full" style="width:37%"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Body grid: kiri konten utama, kanan sidebar -->
      <div class="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">

        <!-- KIRI (2 kolom): Konten utama -->
        <div class="lg:col-span-2 space-y-5">

          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <h2 class="text-2xl font-extrabold text-slate-900">
              Berikut Cara Penggunaan ARBs
            </h2>

            <!-- List dibuat seperti card list agar mirip desain foto 2 -->
            <ul class="mt-5 space-y-4 text-slate-800">
              <li class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">💊</div>
                  <div>
                    <p class="font-bold text-slate-900">Diberikan secara oral (diminum)</p>
                    <p class="text-slate-700 mt-1">Dikonsumsi melalui mulut sesuai aturan pakai.</p>
                  </div>
                </div>
              </li>

              <li class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">🗓️</div>
                  <div>
                    <p class="font-bold text-slate-900">Umumnya 1 kali sehari</p>
                    <p class="text-slate-700 mt-1">Dosis dan jadwal bisa berbeda sesuai kondisi pasien.</p>
                  </div>
                </div>
              </li>

              <li class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">🌙</div>
                  <div>
                    <p class="font-bold text-slate-900">Sering diberikan regimen 0-0-1 (malam hari)</p>
                    <p class="text-slate-700 mt-1">Sering diminum malam untuk membantu kontrol tekanan darah.</p>
                  </div>
                </div>
              </li>

              <li class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">🍽️</div>
                  <div>
                    <p class="font-bold text-slate-900">Dapat diminum sebelum atau sesudah makan</p>
                    <p class="text-slate-700 mt-1">Ikuti instruksi dokter bila ada aturan khusus.</p>
                  </div>
                </div>
              </li>

              <li class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">⏰</div>
                  <div>
                    <p class="font-bold text-slate-900">Harus diminum pada jam yang sama setiap hari</p>
                    <p class="text-slate-700 mt-1">Membantu konsistensi kadar obat dan kontrol tekanan darah.</p>
                  </div>
                </div>
              </li>

              <li class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">⚠️</div>
                  <div>
                    <p class="font-bold text-slate-900">Tidak boleh dihentikan tanpa konsultasi dokter</p>
                    <p class="text-slate-700 mt-1">Menghentikan mendadak dapat membuat tekanan darah tidak terkontrol.</p>
                  </div>
                </div>
              </li>

              <li class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">📌</div>
                  <div>
                    <p class="font-bold text-slate-900">Penggunaan jangka panjang</p>
                    <p class="text-slate-700 mt-1">
                      Untuk menjaga tekanan darah stabil dan membantu mencegah komplikasi.
                    </p>
                  </div>
                </div>
              </li>
            </ul>
          </div>

          <!-- Intinya (seperti gaya foto 2) -->
          <div class="rounded-3xl bg-white/35 border border-white/40 p-6">
            <p class="text-xl font-extrabold text-slate-900">Intinya</p>
            <p class="mt-2 text-slate-800 leading-relaxed">
              Gunakan ARBs secara rutin, pada jam yang sama setiap hari, dan jangan menghentikan tanpa konsultasi dokter.
            </p>
          </div>
        </div>

        <!-- KANAN: Sidebar (ilustrasi + tips) -->
        <aside class="space-y-6">
          <div class="rounded-3xl bg-white/20 border border-white/40 p-6">
            <div class="rounded-3xl bg-white/25 border border-white/40 p-6 flex items-center justify-center">
              <img
                src="materi 7.png"
                alt="Ilustrasi dokter dan checklist obat"
                class="w-[300px] max-w-full h-auto object-contain img-float"
                loading="lazy"
              />
            </div>
          </div>

          <div class="rounded-3xl bg-slate-900/10 border border-white/40 p-6">
            <p class="text-2xl font-extrabold text-slate-900">Tips Praktis</p>
            <ul class="mt-3 text-slate-800 space-y-2">
              <li>• Pasang alarm minum obat harian.</li>
              <li>• Catat tekanan darah secara rutin.</li>
              <li>• Bawa daftar obat saat kontrol.</li>
            </ul>
          </div>

          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <p class="text-sm text-slate-700">Reminder</p>
            <p class="mt-2 text-slate-900 font-bold">
              Jika ada pusing berat, bengkak, atau keluhan baru, segera konsultasi tenaga kesehatan.
            </p>
          </div>
        </aside>
      </div>
    </section>
      ` : ''}

      <!-- Efek Samping ARBs" (Point 4) -->
      ${isEfekSampingARBs ? `
      <section class="rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10">
      <!-- Top: badge + judul + desc (kiri) + progress (kanan) -->
      <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div class="flex-1">
          <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/35 border border-white/40 text-slate-800">
            Materi Edukasi • ARBs
          </span>

          <h1 class="mt-4 text-5xl font-extrabold text-slate-900 leading-tight">
            Efek Samping ARBs
          </h1>

          <p class="mt-3 text-slate-800 text-lg leading-relaxed max-w-3xl">
            Berikut beberapa efek samping yang mungkin terjadi. Jika keluhan berat atau menetap, segera konsultasi tenaga kesehatan.
          </p>
        </div>

        <!-- Progress Materi -->
        <div class="shrink-0">
          <div class="rounded-3xl bg-white/25 border border-white/40 px-8 py-7 w-[190px]">
            <p class="text-slate-700 text-lg">Materi</p>
            <p id="materiText" class="mt-1 text-3xl font-extrabold text-slate-900">4 / 8</p>

            <div class="mt-4 h-3 w-full rounded-full bg-white/40 overflow-hidden">
              <div id="materiBar" class="h-full bg-slate-900/70 rounded-full" style="width:50%"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Body grid -->
      <div class="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">

        <!-- KIRI: Konten utama -->
        <div class="lg:col-span-2 space-y-6">

          <!-- Efek samping -->
          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <h2 class="text-2xl font-extrabold text-slate-900">
              Beberapa efek samping yang mungkin terjadi
            </h2>

            <!-- dibuat seperti list card agar konsisten desain -->
            <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">🧂</div>
                  <div>
                    <p class="font-bold text-slate-900">Hiperkalemia</p>
                    <p class="text-slate-700 mt-1">(kadar kalium meningkat)</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">📉</div>
                  <div>
                    <p class="font-bold text-slate-900">Hipotensi</p>
                    <p class="text-slate-700 mt-1">(tekanan darah terlalu rendah)</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">🧍‍♂️</div>
                  <div>
                    <p class="font-bold text-slate-900">Pusing saat perubahan posisi</p>
                    <p class="text-slate-700 mt-1">(hipotensi ortostatik)</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">🤕</div>
                  <div>
                    <p class="font-bold text-slate-900">Sakit kepala</p>
                    <p class="text-slate-700 mt-1">Keluhan ringan–sedang pada sebagian pasien.</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">😴</div>
                  <div>
                    <p class="font-bold text-slate-900">Kelelahan</p>
                    <p class="text-slate-700 mt-1">Bisa muncul di awal penggunaan.</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl bg-white/25 border border-white/40 p-5">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">🚽</div>
                  <div>
                    <p class="font-bold text-slate-900">Diare</p>
                    <p class="text-slate-700 mt-1">Jaga asupan cairan bila terjadi.</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl bg-white/25 border border-white/40 p-5 md:col-span-2">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">💧</div>
                  <div>
                    <p class="font-bold text-slate-900">Penurunan jumlah urine</p>
                    <p class="text-slate-700 mt-1">Perlu evaluasi, terutama bila disertai bengkak/keluhan lain.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Risiko lebih tinggi -->
          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <div class="flex items-center gap-3">
              <div class="h-10 w-10 rounded-xl bg-amber-500/20 grid place-items-center">⚠️</div>
              <h2 class="text-2xl font-extrabold text-slate-900">Risiko lebih tinggi pada</h2>
            </div>

            <div class="mt-5 flex flex-wrap gap-3">
              <span class="px-4 py-2 rounded-full bg-slate-900/10 text-slate-900 font-semibold">👴 Lansia</span>
              <span class="px-4 py-2 rounded-full bg-slate-900/10 text-slate-900 font-semibold">💊 Polifarmasi (banyak obat)</span>
            </div>
          </div>

        </div>

        <!-- KANAN: Sidebar -->
        <aside class="space-y-6">
          <div class="rounded-3xl bg-white/20 border border-white/40 p-5">
            <div class="rounded-3xl bg-white/25 border border-white/40 p-4 flex items-center justify-center">
              <img
                src="materi 7.png"
                alt="Ilustrasi dokter dan checklist obat"
                class="max-h-[180px] w-auto object-contain img-float"
                loading="lazy"
              />
            </div>
          </div>

          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <p class="text-2xl font-extrabold text-slate-900">Tips Praktis</p>
            <ul class="mt-3 list-disc pl-5 text-slate-800 space-y-1">
              <li>Bangun perlahan saat berdiri untuk mengurangi pusing.</li>
              <li>Periksa tekanan darah secara berkala.</li>
              <li>Laporkan obat lain yang sedang dikonsumsi.</li>
            </ul>
          </div>

          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <p class="text-sm text-slate-700">Reminder</p>
            <p class="mt-2 text-slate-900 font-bold">
              Jika muncul pusing berat, lemas hebat, bengkak, atau urine berkurang, segera konsultasi tenaga kesehatan.
            </p>
          </div>

          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <p class="text-2xl font-extrabold text-slate-900">Intinya</p>
            <p class="mt-2 text-slate-800 leading-relaxed">
              Efek samping bisa terjadi pada sebagian pasien. Pantau keluhan, dan konsultasi jika gejala berat atau menetap.
            </p>
          </div>
        </aside>
      </div>
    </section>
      ` : ''}

      <!-- Kontraindikasi ARBs" (Point 6) -->
      ${isKontraindikasiARBs ? `
        <section class="rounded-3xl bg-sky-200/85 border border-white/40 shadow-xl p-8 md:p-10">

      <!-- TOP: badge + judul (kiri) + progress (kanan) -->
      <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div class="flex-1">
          <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/35 border border-white/40 text-slate-800">
            Materi Edukasi • ARBs
          </span>

          <h1 class="mt-4 text-5xl font-extrabold text-slate-900 leading-tight">
            ARBs tidak dianjurkan pada
          </h1>

          <p class="mt-3 text-slate-800 text-lg leading-relaxed max-w-3xl">
            Berikut kondisi/kelompok yang perlu perhatian khusus. Konsultasikan dengan dokter sebelum menggunakan ARBs.
          </p>
        </div>

        <!-- Progress Materi (Materi 6/8 = 62.5%) -->
        <div class="shrink-0">
          <div class="rounded-3xl bg-white/25 border border-white/40 px-8 py-7 w-[190px]">
            <p class="text-slate-700 text-lg">Materi</p>
            <p id="materiText" class="mt-1 text-3xl font-extrabold text-slate-900">6 / 8</p>

            <div class="mt-4 h-3 w-full rounded-full bg-white/40 overflow-hidden">
              <div id="materiBar" class="h-full bg-slate-900/70 rounded-full" style="width:71.43%"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- BODY GRID -->
      <div class="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">

        <!-- KIRI: grid gambar kondisi (gambar kamu dipertahankan) -->
        <div class="lg:col-span-2">
          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <h2 class="text-2xl font-extrabold text-slate-900">
              Kondisi yang perlu dihindari / perlu konsultasi dokter
            </h2>

            <div class="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-5">
              <!-- 1 -->
              <div class="rounded-2xl bg-white/25 border border-white/40 p-4 text-center hover:bg-white/35 transition">
                <div class="aspect-square rounded-2xl bg-white/50 overflow-hidden grid place-items-center">
                  <img src="ibu hamil.png" alt="Ibu hamil" class="w-full h-full object-contain p-2" />
                </div>
                <p class="mt-3 font-bold text-slate-900">Ibu hamil</p>
              </div>

              <!-- 2 -->
              <div class="rounded-2xl bg-white/25 border border-white/40 p-4 text-center hover:bg-white/35 transition">
                <div class="aspect-square rounded-2xl bg-white/50 overflow-hidden grid place-items-center">
                  <img src="ibu menyusui.png" alt="Ibu menyusui" class="w-full h-full object-contain p-2" />
                </div>
                <p class="mt-3 font-bold text-slate-900">Ibu menyusui</p>
              </div>

              <!-- 3 -->
              <div class="rounded-2xl bg-white/25 border border-white/40 p-4 text-center hover:bg-white/35 transition">
                <div class="aspect-square rounded-2xl bg-white/50 overflow-hidden grid place-items-center">
                  <img src="Hipersensitivitas terhadap obat.png" alt="Hipersensitivitas terhadap obat" class="w-full h-full object-contain p-2" />
                </div>
                <p class="mt-3 font-bold text-slate-900 leading-snug">Hipersensitivitas<br/>terhadap obat</p>
              </div>

              <!-- 4 -->
              <div class="rounded-2xl bg-white/25 border border-white/40 p-4 text-center hover:bg-white/35 transition">
                <div class="aspect-square rounded-2xl bg-white/50 overflow-hidden grid place-items-center">
                  <img src="Gangguan hati berat.png" alt="Gangguan hati berat / obat tertentu" class="w-full h-full object-contain p-2" />
                </div>
                <p class="mt-3 font-bold text-slate-900">Gangguan hati berat</p>
              </div>

              <!-- 5 -->
              <div class="rounded-2xl bg-white/25 border border-white/40 p-4 text-center hover:bg-white/35 transition">
                <div class="aspect-square rounded-2xl bg-white/50 overflow-hidden grid place-items-center">
                  <img src="gangguan ginjal.png" alt="Gangguan ginjal berat" class="w-full h-full object-contain p-2" />
                </div>
                <p class="mt-3 font-bold text-slate-900 leading-snug">Gangguan ginjal<br/>berat</p>
              </div>

              <!-- 6 -->
              <div class="rounded-2xl bg-white/25 border border-white/40 p-4 text-center hover:bg-white/35 transition">
                <div class="aspect-square rounded-2xl bg-white/50 overflow-hidden grid place-items-center">
                  <img src="Riwayat stroke tertentu.png" alt="Riwayat stroke tertentu" class="w-full h-full object-contain p-2" />
                </div>
                <p class="mt-3 font-bold text-slate-900 leading-snug">Riwayat stroke<br/>tertentu</p>
              </div>
            </div>

            <!-- Tambahan (opsional) -->
            <div class="mt-6 rounded-2xl bg-white/35 border border-white/40 p-5">
              <p class="font-bold text-slate-900">Catatan</p>
              <p class="mt-1 text-slate-800 leading-relaxed">
                Jika memiliki salah satu kondisi di atas, gunakan ARBs hanya dengan pemantauan dan anjuran dokter.
              </p>
            </div>
          </div>
        </div>

        <!-- KANAN: sidebar (dokter + ringkasan + tips) -->
        <aside class="space-y-6">
          <!-- dokter (dipertahankan) -->
          <div class="rounded-3xl bg-white/20 border border-white/40 p-5">
            <div class="rounded-3xl bg-white/25 border border-white/40 p-4 flex items-center justify-center">
              <img
                src="materi 7.png"
                alt="Ilustrasi dokter dan checklist obat"
                class="max-h-[180px] w-auto object-contain img-float"
                loading="lazy"
              />
            </div>
          </div>

          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <p class="text-2xl font-extrabold text-slate-900">Ringkasan Cepat</p>
            <ul class="mt-3 list-disc pl-5 text-slate-800 space-y-1">
              <li>Hindari penggunaan pada kehamilan.</li>
              <li>Waspada pada gangguan ginjal berat.</li>
              <li>Konsultasi jika ada riwayat stroke tertentu atau alergi obat.</li>
            </ul>
          </div>

          <div class="rounded-3xl bg-white/25 border border-white/40 p-6">
            <p class="text-2xl font-extrabold text-slate-900">Tips</p>
            <ul class="mt-3 list-disc pl-5 text-slate-800 space-y-1">
              <li>Selalu informasikan kondisi kesehatan & obat yang diminum.</li>
              <li>Jangan mengganti/menambah obat tanpa arahan dokter.</li>
              <li>Catat gejala yang muncul setelah minum obat.</li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
      ` : ''}

      <!-- Hal yang Perlu Dihindari" (Point 7) -->
      ${isHalyangPerluDihindari ? `
        <div class="rounded-3xl bg-sky-200/80 border border-white/40 shadow-xl p-8 md:p-10">
          <!-- Header card -->
          <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/40 text-slate-800 text-sm">
                Materi Edukasi • ARBs
              </span>
              <h2 class="mt-3 text-2xl md:text-3xl font-extrabold text-slate-900">
                Hal yang Perlu Dihindari
              </h2>
              <p class="mt-2 text-slate-700 leading-relaxed max-w-2xl">
                Berikut kebiasaan/hal yang sebaiknya dihindari agar terapi aman dan efektif.
              </p>
            </div>

          <!-- Progress / info kecil -->
          <div class="rounded-2xl bg-white/35 border border-white/40 px-4 py-3 w-full md:w-auto">
            <p class="text-sm text-slate-700">Materi</p>
            <p class="text-lg font-bold text-slate-900">7 / 8</p>
            <div class="mt-2 h-2 w-full md:w-40 rounded-full bg-white/40 overflow-hidden">
              <div class="h-full w-[87.5%] bg-slate-900/70 rounded-full"></div>
            </div>
          </div>
        </div>

          <!-- Body -->
          <div class="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- KIRI: poin-poin -->
            <div class="md:col-span-2 space-y-4">
              <!-- Item -->
              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">⚠️</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Hindari konsumsi obat anti-nyeri sembarangan
                    </h3>
                    <p class="mt-1 text-slate-700 leading-relaxed">
                      Terutama jika berlebihan tanpa konsultasi, karena bisa memicu efek samping/komplikasi.
                    </p>
                  </div>
                </div>
              </div>

              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">💊</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Jangan gabungkan dengan obat antihipertensi lain tanpa anjuran dokter
                    </h3>
                    <p class="mt-1 text-slate-700 leading-relaxed">
                      Risiko interaksi meningkat jika kombinasi obat tidak terkontrol.
                    </p>
                  </div>
                </div>
              </div>

              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">🧾</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Laporkan semua obat yang sedang dikonsumsi
                  </h3>
                  <p class="mt-1 text-slate-700 leading-relaxed">
                    Termasuk vitamin/suplemen, untuk mencegah interaksi obat.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- KANAN: ilustrasi + ringkasan -->
          <aside class="rounded-2xl bg-white/35 border border-white/40 p-6">
            <img src="materi 7.png" alt="Ilustrasi" class="w-full max-w-[220px] mx-auto mb-5 drop-shadow" />
            <div class="space-y-3">
              <div class="rounded-xl bg-white/40 p-4">
                <p class="font-bold text-slate-900">Ringkasan Cepat</p>
                <ul class="mt-2 text-slate-700 text-sm space-y-1">
                  <li>• Jangan tambah obat sendiri</li>
                  <li>• Hindari kombinasi tanpa dokter</li>
                  <li>• Catat semua obat/suplemen</li>
                </ul>
              </div>

              <div class="rounded-xl bg-slate-900/10 p-4">
                <p class="font-bold text-slate-900">Tips</p>
                <p class="mt-1 text-sm text-slate-700 leading-relaxed">
                  Simpan daftar obat di HP agar mudah ditunjukkan saat kontrol.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
      ` : ''}

      <!-- Peran Perawat dalam Terapi ARBs" (Point 8) -->
      ${isPeranPerawatdalamTerapiARBs ? `
        <div class="rounded-3xl bg-sky-200/80 border border-white/40 shadow-xl p-8 md:p-10">
          <!-- Header card -->
          <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/40 text-slate-800 text-sm">
                Materi Edukasi • ARBs
              </span>
              <h2 class="mt-3 text-2xl md:text-3xl font-extrabold text-slate-900">
                Peran Perawat dalam Terapi ARBs
              </h2>
              <p class="mt-2 text-slate-700 leading-relaxed max-w-2xl">
                Perawat berperan dalam:
              </p>
            </div>

          <!-- Progress / info kecil -->
          <div class="rounded-2xl bg-white/35 border border-white/40 px-4 py-3 w-full md:w-auto">
            <p class="text-sm text-slate-700">Materi</p>
            <p class="text-lg font-bold text-slate-900">8 / 8</p>
            <div class="mt-2 h-2 w-full md:w-40 rounded-full bg-white/40 overflow-hidden">
              <div class="h-full w-[100%] bg-slate-900/70 rounded-full"></div>
            </div>
          </div>
        </div>

          <!-- Body -->
          <div class="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- KIRI: poin-poin -->
            <div class="md:col-span-2 space-y-4">
              <!-- Item -->
              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">🚨</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Meningkatkan kepatuhan minum obat
                    </h3>
                    <p class="mt-1 text-slate-700 leading-relaxed">
                      Mengedukasi pasien tentang pentingnya minum obat sesuai anjuran untuk mencegah komplikasi.
                    </p>
                  </div>
                </div>
              </div>

              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">📚</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Memberikan edukasi tujuan terapi
                    </h3>
                    <p class="mt-1 text-slate-700 leading-relaxed">
                      Menjelaskan kepada pasien tujuan dari terapi yang diberikan agar mereka memahami manfaatnya.
                    </p>
                  </div>
                </div>
              </div>

              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">📄</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Menjelaskan kemungkinan efek samping
                  </h3>
                  <p class="mt-1 text-slate-700 leading-relaxed">
                    Memberikan informasi tentang efek samping yang mungkin terjadi dan bagaimana cara menghadapinya.
                  </p>
                </div>
              </div>
            </div>

              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">🧠</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Mengajarkan pencegahan hipotensi ortostatik
                    </h3>
                    <p class="mt-1 text-slate-700 leading-relaxed">
                      Memberikan edukasi tentang cara mencegah hipotensi ortostatik, seperti menghindari perubahan posisi tubuh mendadak.
                    </p>
                  </div>
                </div>
              </div>

              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">❤️</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Memantau tekanan darah
                    </h3>
                    <p class="mt-1 text-slate-700 leading-relaxed">
                      Memastikan tekanan darah pasien terpantau dengan baik untuk mendeteksi masalah kesehatan secara dini.
                    </p>
                  </div>
                </div>
              </div>

              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">🧐</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Mengidentifikasi efek samping sejak dini
                    </h3>
                    <p class="mt-1 text-slate-700 leading-relaxed">
                      Mengajarkan pasien untuk mengenali dan melaporkan efek samping sejak awal untuk penanganan lebih cepat.
                    </p>
                  </div>
                </div>
              </div>

              <div class="group rounded-2xl bg-white/35 border border-white/40 p-5 hover:bg-white/45 transition">
                <div class="flex gap-4">
                  <div class="h-10 w-10 rounded-xl bg-slate-900/10 grid place-items-center">
                    <span class="text-lg">🩺</span>
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900">
                      Mengkaji riwayat hipertensi, DM, dan gangguan ginjal
                    </h3>
                    <p class="mt-1 text-slate-700 leading-relaxed">
                      Memeriksa riwayat medis pasien untuk menentukan pengobatan yang tepat sesuai kondisi kesehatan mereka.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          <!-- KANAN: ilustrasi + ringkasan -->
          <aside class="rounded-2xl bg-white/35 border border-white/40 p-6">
            <img src="materi 7.png" alt="Ilustrasi" class="w-full max-w-[220px] mx-auto mb-5 drop-shadow" />
            <div class="space-y-3">
              <div class="rounded-xl bg-white/40 p-4">
                <p class="font-bold text-slate-900">Ringkasan Cepat</p>
                <ul class="mt-2 text-slate-700 text-sm space-y-1">
                  <li>• Jangan tambah obat tanpa konsultasi</li>
                  <li>• Hindari kombinasi obat tanpa dokter</li>
                  <li>• Catat semua obat/suplemen yang dikonsumsi</li>
                  <li>• Perhatikan perubahan posisi tubuh secara bertahap</li>
                  <li>• Pastikan tekanan darah terpantau dengan baik</li>
                  <li>• Lapor efek samping segera jika muncul</li>
                  <li>• Periksa riwayat medis untuk terapi yang tepat</li>
                </ul>
              </div>

              <div class="rounded-xl bg-slate-900/10 p-4">
                <p class="font-bold text-slate-900">Tips</p>
                <p class="mt-1 text-sm text-slate-700 leading-relaxed">
                  Perawat berperan dalam memastikan kepatuhan obat, edukasi terapi, pemantauan tekanan darah, serta identifikasi efek samping dan riwayat medis pasien.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
      ` : ''}

    </div>
  
    <div class="mt-6 flex flex-wrap gap-3">
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold bg-slate-900 text-white hover:opacity-90" onclick="window.scrollTo({top:0, behavior:'smooth'})">
        Ke atas
      </button>
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        Dashboard
      </button>
    </div>
  `);
}

function viewVideo() {
  return layout(`
    <div class="flex items-start justify-between gap-4">
      <div>
        <div class="text-xs text-slate-500">Video Edukasi</div>
        <div class="text-2xl font-black tracking-tight">Video MP4</div>
        <div class="mt-1 text-slate-600">Letakkan file di <code>/video/edukasi.mp4</code> atau ubah URL di <code>app.js</code>.</div>
      </div>
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        ← Kembali
      </button>
    </div>
      
    <div class="mt-6 rounded-3xl border bg-white p-4 shadow-sm">
      <video class="w-full rounded-2xl" controls preload="metadata">
        <source src="${escapeHtml(state.videoUrl)}" type="video/mp4" />
        Browser kamu tidak mendukung pemutar video.
      </video>
    </div>
  `);
}

function viewAbout() {
  return layout(`
    <div class="flex items-start justify-between gap-4">
      <div>
        <div class="text-2xl font-black tracking-tight">Tentang</div>
        <div class="mt-1 text-slate-600">Web edukasi ARBs untuk pasien diabetes (materi + video).</div>
      </div>
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        ← Kembali
      </button>
    </div>

    <div class="mt-6 rounded-3xl border bg-blue-300 p-6 shadow-sm leading-relaxed text-slate-800">
      <p>Ini adalah web statis (tanpa build) yang memakai Tailwind CDN dan Firebase Auth (Google login).</p>
      <p class="mt-3">Kalau nanti kamu mau ada progress “sudah dibaca” atau quiz, kita tinggal tambah penyimpanan (Firestore/DB) dan halaman admin.</p>
    </div>
  `);
}

function viewNotFound() {
  return layout(`
    <div class="rounded-3xl border bg-white p-6 shadow-sm">
      <div class="text-xl font-black">Halaman tidak ditemukan</div>
      <button class="mt-4 rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        Ke Dashboard
      </button>
    </div>
  `);
  
}

function render() {
  const [p0] = state.route.parts;

  // guard: if user is not logged in, always show login
  if (!state.user) {
    $app.innerHTML = viewLogin();
    return;
  }

  if (p0 === 'dashboard' || !p0) $app.innerHTML = viewDashboard();
  else if (p0 === 'materi') $app.innerHTML = viewMateri();
  else if (p0 === 'video') $app.innerHTML = viewVideo();
  else if (p0 === 'about') $app.innerHTML = viewAbout();
  else $app.innerHTML = viewNotFound();
}

render();

// Menghilangkan splash screen setelah 2 detik
const splashScreen = document.getElementById('splash');
if (splashScreen) {
  setTimeout(() => {
    splashScreen.classList.add('hide');
    setTimeout(() => splashScreen.classList.add('gone'), 500); 
  }, 1000); 
}



