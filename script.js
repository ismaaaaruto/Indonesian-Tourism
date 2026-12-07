/* =====================================================
   INDONESIAN TOURISM - script.js
   Berisi: data paket & hotel, menu mobile, filter,
   dan fungsi pemrosesan transaksi.
   ===================================================== */

/* ---------- DATA ---------- */
// Harga paket per orang (Rupiah). Harga ilustrasi untuk keperluan tugas.
const PAKET = [
  { id: "yogya",     nama: "Yogyakarta: Borobudur & Prambanan", durasi: "3 hari 2 malam", malam: 2, harga: 2450000 },
  { id: "bromo",     nama: "Malang & Gunung Bromo",            durasi: "2 hari 1 malam", malam: 1, harga: 1650000 },
  { id: "bali",      nama: "Bali: Ubud & Tanah Lot",           durasi: "4 hari 3 malam", malam: 3, harga: 3850000 },
  { id: "komodo",    nama: "Labuan Bajo & Pulau Komodo",       durasi: "3 hari 2 malam", malam: 2, harga: 4950000 },
  { id: "rajaampat", nama: "Raja Ampat Bahari",                durasi: "5 hari 4 malam", malam: 4, harga: 11500000 },
  { id: "toba",      nama: "Danau Toba & Pulau Samosir",       durasi: "3 hari 2 malam", malam: 2, harga: 2900000 },
  { id: "toraja",    nama: "Tana Toraja Budaya",               durasi: "4 hari 3 malam", malam: 3, harga: 4200000 }
];

// Harga hotel per kamar per malam (Rupiah). Perkiraan, dapat berubah sewaktu-waktu.
const HOTEL = [
  {
    id: "kempinski", nama: "Hotel Indonesia Kempinski Jakarta", kota: "Jakarta", bintang: 5, harga: 2900000,
    alamat: "Jl. M.H. Thamrin No. 1, Jakarta Pusat", gambar: "foto/hotel-jakarta.jpeg",
    fasilitas: ["Wi-Fi", "Kolam renang", "Spa", "Pusat kebugaran", "Restoran", "Sarapan"],
    info: "Berada di Bundaran HI, dekat stasiun MRT dan pusat perbelanjaan. Cocok untuk transit sebelum ke destinasi lain."
  },
  {
    id: "savoy", nama: "Savoy Homann Bandung", kota: "Bandung", bintang: 4, harga: 950000,
    alamat: "Jl. Asia Afrika No. 112, Bandung", gambar: "foto/Savoy Homann Bandung.jpg",
    fasilitas: ["Wi-Fi", "Kolam renang", "Restoran", "Sarapan", "Ruang rapat"],
    info: "Hotel bersejarah bergaya art deco di kawasan Asia Afrika, dekat Gedung Merdeka."
  },
  {
    id: "tentrem", nama: "Hotel Tentrem Yogyakarta", kota: "Yogyakarta", bintang: 5, harga: 1950000,
    alamat: "Jl. P. Mangkubumi No. 72A, Yogyakarta", gambar: "foto/Hotel Tentrem Yogyakarta.jpg",
    fasilitas: ["Wi-Fi", "Kolam renang", "Spa", "Restoran", "Sarapan", "Pusat kebugaran"],
    info: "Dekat Tugu Yogyakarta dan Malioboro. Pas untuk paket Borobudur & Prambanan.", paket: "yogya"
  },
  {
    id: "majapahit", nama: "Hotel Majapahit Surabaya", kota: "Surabaya", bintang: 5, harga: 1600000,
    alamat: "Jl. Tunjungan No. 65, Surabaya", gambar: "foto/Hotel Majapahit Surabaya.jpeg",
    fasilitas: ["Wi-Fi", "Kolam renang", "Restoran", "Sarapan", "Spa"],
    info: "Bangunan bersejarah era kolonial di jantung kota. Surabaya adalah gerbang menuju Bromo.", paket: "bromo"
  },
  {
    id: "mulia", nama: "The Mulia Bali", kota: "Bali", bintang: 5, harga: 6800000,
    alamat: "Jl. Raya Nusa Dua Selatan, Nusa Dua, Bali", gambar: "foto/The Mulia Bali.jpeg",
    fasilitas: ["Wi-Fi", "Pantai pribadi", "Kolam renang", "Spa", "Restoran", "Sarapan", "Pusat kebugaran"],
    info: "Resor tepi pantai di kawasan Nusa Dua. Cocok untuk liburan keluarga dan bulan madu.", paket: "bali"
  },
  {
    id: "ayana", nama: "AYANA Komodo Waecicu Beach", kota: "Labuan Bajo", bintang: 5, harga: 3900000,
    alamat: "Pantai Waecicu, Labuan Bajo, Nusa Tenggara Timur", gambar: "foto/AYANA Komodo Waecicu Beach.jpeg",
    fasilitas: ["Wi-Fi", "Pantai", "Kolam renang", "Spa", "Restoran", "Sarapan"],
    info: "Resor tepi pantai dengan pemandangan matahari terbenam. Titik awal tur pulau Komodo.", paket: "komodo"
  }
];

const KURS_USD = 16000;      // kurs ilustrasi untuk estimasi
const PPN = 0.11;            // pajak dan layanan
const KODE_PROMO = { NUSANTARA10: 0.10 };
const KUNCI_RIWAYAT = "idt_transaksi";

/* ---------- FUNGSI BANTU ---------- */
function formatRupiah(angka) {
  return "Rp" + Math.round(angka).toLocaleString("id-ID");
}

function formatTanggal(isoString) {
  const tgl = new Date(isoString + "T00:00:00");
  return tgl.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function cariPaket(id) { return PAKET.find(function (p) { return p.id === id; }); }
function cariHotel(id) { return HOTEL.find(function (h) { return h.id === id; }); }

function bintangTeks(n) { return "★".repeat(n); }

// Penyimpanan riwayat; memakai try/catch bila localStorage tidak tersedia
let riwayatMemori = [];
function bacaRiwayat() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_RIWAYAT)) || [];
  } catch (e) {
    return riwayatMemori;
  }
}
function simpanRiwayat(data) {
  riwayatMemori = data;
  try { localStorage.setItem(KUNCI_RIWAYAT, JSON.stringify(data)); } catch (e) { /* abaikan */ }
}

/* ---------- MENU NAVIGASI (semua halaman) ---------- */
function initMenu() {
  const tombol = document.getElementById("menuBtn");
  const daftar = document.getElementById("navList");
  if (!tombol || !daftar) return;

  tombol.addEventListener("click", function () {
    const terbuka = daftar.classList.toggle("active");
    tombol.setAttribute("aria-expanded", terbuka ? "true" : "false");
    tombol.innerHTML = terbuka ? "&#10005;" : "&#9776;";
  });

  // Tandai menu halaman yang sedang dibuka
  const halaman = document.body.getAttribute("data-halaman");
  daftar.querySelectorAll("a").forEach(function (a) {
    if (a.getAttribute("data-menu") === halaman) a.classList.add("aktif");
  });

  const tahun = document.getElementById("tahun");
  if (tahun) tahun.textContent = new Date().getFullYear();
}

/* ---------- FILTER BUDAYA ---------- */
function initFilterBudaya() {
  const tombol = document.querySelectorAll("#filterBudaya button");
  const kartu = document.querySelectorAll(".card.budaya");
  const info = document.getElementById("jumlahBudaya");
  if (!tombol.length) return;

  function terapkan(kategori) {
    let jumlah = 0;
    kartu.forEach(function (k) {
      const cocok = kategori === "semua" || k.getAttribute("data-kategori") === kategori;
      k.classList.toggle("tersembunyi", !cocok);
      if (cocok) jumlah++;
    });
    tombol.forEach(function (t) {
      t.classList.toggle("aktif", t.getAttribute("data-filter") === kategori);
    });
    if (info) info.textContent = "Menampilkan " + jumlah + " budaya";
  }

  tombol.forEach(function (t) {
    t.addEventListener("click", function () { terapkan(t.getAttribute("data-filter")); });
  });
  terapkan("semua");
}

/* ---------- FILTER WISATA ---------- */
function initFilterWisata() {
  const tombol = document.querySelectorAll("#filterWisata button");
  const kartu = document.querySelectorAll(".card.wisata");
  if (!tombol.length) return;

  function terapkan(tipe) {
    kartu.forEach(function (k) {
      const cocok = tipe === "semua" || k.getAttribute("data-tipe") === tipe;
      k.classList.toggle("tersembunyi", !cocok);
    });
    tombol.forEach(function (t) {
      t.classList.toggle("aktif", t.getAttribute("data-filter") === tipe);
    });
  }
  tombol.forEach(function (t) {
    t.addEventListener("click", function () { terapkan(t.getAttribute("data-filter")); });
  });
}

/* ---------- TABEL PAKET (halaman wisata) ---------- */
function initPaket() {
  const body = document.getElementById("tabelPaketBody");
  if (!body) return;
  body.innerHTML = PAKET.map(function (p) {
    return "<tr><td>" + p.nama + "</td><td>" + p.durasi + '</td><td class="angka">' + formatRupiah(p.harga) +
      '</td><td><a class="btn btn-kecil" href="transaksi.html?paket=' + p.id + '">Pesan</a></td></tr>';
  }).join("");
}

/* ---------- HALAMAN HOTEL ---------- */
function initHotel() {
  const wadah = document.getElementById("daftarHotel");
  const tabelBody = document.getElementById("tabelHotelBody");
  if (!wadah) return;

  const pilihKota = document.getElementById("filterKota");
  const pilihUrut = document.getElementById("urutHotel");

  // isi pilihan kota dari data
  HOTEL.map(function (h) { return h.kota; })
    .filter(function (k, i, arr) { return arr.indexOf(k) === i; })
    .forEach(function (kota) {
      const opt = document.createElement("option");
      opt.value = kota;
      opt.textContent = kota;
      pilihKota.appendChild(opt);
    });

  function tampilkan() {
    let data = HOTEL.filter(function (h) {
      return pilihKota.value === "semua" || h.kota === pilihKota.value;
    });
    if (pilihUrut.value === "murah") data.sort(function (a, b) { return a.harga - b.harga; });
    if (pilihUrut.value === "mahal") data.sort(function (a, b) { return b.harga - a.harga; });

    wadah.innerHTML = data.map(function (h) {
      return '<article class="card">' +
        '<img class="card-img" src="' + h.gambar + '" alt="Ilustrasi hotel di ' + h.kota + '">' +
        '<div class="card-body">' +
          '<span class="tag">' + h.kota + '</span>' +
          '<h3>' + h.nama + '</h3>' +
          '<div class="bintang" aria-label="Bintang ' + h.bintang + '">' + bintangTeks(h.bintang) + '</div>' +
          '<p class="alamat">' + h.alamat + '</p>' +
          '<p>' + h.info + '</p>' +
          '<ul class="fasilitas">' + h.fasilitas.map(function (f) { return "<li>" + f + "</li>"; }).join("") + '</ul>' +
          '<p class="harga">' + formatRupiah(h.harga) + ' <small>/ kamar / malam</small></p>' +
          '<div class="card-aksi"><a class="btn btn-kecil" href="transaksi.html?hotel=' + h.id + '">Pesan hotel ini</a></div>' +
        '</div></article>';
    }).join("");

    tabelBody.innerHTML = data.map(function (h) {
      return "<tr><td>" + h.nama + "</td><td>" + h.kota + "</td><td>" + bintangTeks(h.bintang) +
        '</td><td class="angka">' + formatRupiah(h.harga) + "</td><td>14.00 / 12.00</td></tr>";
    }).join("");

    if (!data.length) wadah.innerHTML = '<p class="kosong">Belum ada hotel untuk pilihan ini.</p>';
  }

  pilihKota.addEventListener("change", tampilkan);
  pilihUrut.addEventListener("change", tampilkan);
  tampilkan();
}

/* ---------- TRANSAKSI ---------- */
// Menghitung seluruh rincian biaya dari data form
function hitungBiaya(data) {
  const paket = cariPaket(data.paket);
  const hotel = data.hotel ? cariHotel(data.hotel) : null;

  const biayaPaket = paket ? paket.harga * data.peserta : 0;
  const biayaHotel = hotel ? hotel.harga * data.kamar * data.malam : 0;
  const subtotal = biayaPaket + biayaHotel;

  const kode = (data.promo || "").trim().toUpperCase();
  const persenDiskon = KODE_PROMO[kode] || 0;
  const diskon = subtotal * persenDiskon;

  const pajak = (subtotal - diskon) * PPN;
  const total = subtotal - diskon + pajak;

  return {
    biayaPaket: biayaPaket, biayaHotel: biayaHotel, subtotal: subtotal,
    diskon: diskon, persenDiskon: persenDiskon, promoValid: persenDiskon > 0 || kode === "",
    pajak: pajak, total: total
  };
}

function buatKodeBooking() {
  const sekarang = new Date();
  const tgl = String(sekarang.getFullYear()).slice(2) +
    String(sekarang.getMonth() + 1).padStart(2, "0") +
    String(sekarang.getDate()).padStart(2, "0");
  const acak = Math.random().toString(36).slice(2, 6).toUpperCase();
  return "IDT-" + tgl + "-" + acak;
}

function initTransaksi() {
  const form = document.getElementById("formTransaksi");
  if (!form) return;

  const el = {
    nama: document.getElementById("nama"),
    email: document.getElementById("email"),
    telepon: document.getElementById("telepon"),
    negara: document.getElementById("negara"),
    paspor: document.getElementById("paspor"),
    paket: document.getElementById("paket"),
    tanggal: document.getElementById("tanggal"),
    peserta: document.getElementById("peserta"),
    hotel: document.getElementById("hotel"),
    kamar: document.getElementById("kamar"),
    malam: document.getElementById("malam"),
    promo: document.getElementById("promo"),
    catatan: document.getElementById("catatan"),
    setuju: document.getElementById("setuju")
  };
  let kamarManual = false;

  // isi pilihan paket & hotel dari data
  PAKET.forEach(function (p) {
    const o = document.createElement("option");
    o.value = p.id;
    o.textContent = p.nama + " (" + p.durasi + ") - " + formatRupiah(p.harga) + "/orang";
    el.paket.appendChild(o);
  });
  HOTEL.forEach(function (h) {
    const o = document.createElement("option");
    o.value = h.id;
    o.textContent = h.nama + " - " + formatRupiah(h.harga) + "/malam";
    el.hotel.appendChild(o);
  });

  // tanggal paling awal = 3 hari dari hari ini
  const batas = new Date();
  batas.setDate(batas.getDate() + 3);
  el.tanggal.min = batas.toISOString().slice(0, 10);

  // pilihan awal dari tautan (?paket=bali&hotel=mulia)
  const param = new URLSearchParams(window.location.search);
  if (param.get("paket") && cariPaket(param.get("paket"))) el.paket.value = param.get("paket");
  if (param.get("hotel") && cariHotel(param.get("hotel"))) {
    el.hotel.value = param.get("hotel");
    const h = cariHotel(param.get("hotel"));
    if (h.paket && !param.get("paket")) el.paket.value = h.paket;
  }

  function ambilData() {
    const metode = form.querySelector('input[name="metode"]:checked');
    return {
      nama: el.nama.value.trim(),
      email: el.email.value.trim(),
      telepon: el.telepon.value.trim(),
      negara: el.negara.value.trim(),
      paspor: el.paspor.value.trim(),
      paket: el.paket.value,
      tanggal: el.tanggal.value,
      peserta: parseInt(el.peserta.value, 10) || 0,
      hotel: el.hotel.value,
      kamar: parseInt(el.kamar.value, 10) || 0,
      malam: parseInt(el.malam.value, 10) || 0,
      promo: el.promo.value,
      catatan: el.catatan.value.trim(),
      metode: metode ? metode.value : "",
      setuju: el.setuju.checked
    };
  }

  function sinkronHotel() {
    const adaHotel = el.hotel.value !== "";
    el.kamar.disabled = !adaHotel;
    el.malam.disabled = !adaHotel;
  }

  function perbaruiRingkasan() {
    const d = ambilData();
    const paket = cariPaket(d.paket);
    const hasil = hitungBiaya(d);
    const set = function (id, teks) { document.getElementById(id).textContent = teks; };

    set("rPaket", paket ? paket.nama : "-");
    set("rBiayaPaket", formatRupiah(hasil.biayaPaket));
    set("rBiayaHotel", formatRupiah(hasil.biayaHotel));
    set("rDiskon", hasil.diskon > 0 ? "-" + formatRupiah(hasil.diskon) : formatRupiah(0));
    set("rPajak", formatRupiah(hasil.pajak));
    set("rTotal", formatRupiah(hasil.total));
    set("rUsd", "Perkiraan ± USD " + (hasil.total / KURS_USD).toLocaleString("en-US", { maximumFractionDigits: 0 }) + " (kurs ilustrasi Rp" + KURS_USD.toLocaleString("id-ID") + "/USD)");
    set("rRincianPaket", d.peserta + " orang × " + (paket ? formatRupiah(paket.harga) : "-"));

    const hotel = cariHotel(d.hotel);
    set("rRincianHotel", hotel ? d.kamar + " kamar × " + d.malam + " malam" : "Tanpa hotel");

    const pesanPromo = document.getElementById("pesanPromo");
    if (el.promo.value.trim() === "") pesanPromo.textContent = "";
    else if (hasil.persenDiskon > 0) pesanPromo.textContent = "Kode promo diterapkan: diskon " + (hasil.persenDiskon * 100) + "%.";
    else pesanPromo.textContent = "Kode promo tidak ditemukan.";
  }

  function otomatisKamar() {
    if (!kamarManual) el.kamar.value = Math.max(1, Math.ceil((parseInt(el.peserta.value, 10) || 1) / 2));
  }

  el.paket.addEventListener("change", function () {
    const p = cariPaket(el.paket.value);
    if (p) el.malam.value = p.malam;
    perbaruiRingkasan();
  });
  el.peserta.addEventListener("input", function () { otomatisKamar(); perbaruiRingkasan(); });
  el.kamar.addEventListener("input", function () { kamarManual = true; perbaruiRingkasan(); });
  el.hotel.addEventListener("change", function () { sinkronHotel(); perbaruiRingkasan(); });
  [el.malam, el.promo].forEach(function (x) { x.addEventListener("input", perbaruiRingkasan); });

  // ----- validasi -----
  function tampilError(id, pesan) {
    const p = document.getElementById("err-" + id);
    if (p) p.textContent = pesan;
  }

  function validasi(d) {
    let valid = true;
    const aturan = [
      ["nama", d.nama.length < 3, "Nama lengkap minimal 3 huruf."],
      ["email", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email), "Format email belum benar."],
      ["telepon", d.telepon.replace(/\D/g, "").length < 8, "Isi nomor telepon/WhatsApp yang aktif."],
      ["negara", d.negara.length < 3, "Isi negara asal Anda."],
      ["paspor", d.paspor.length < 5, "Isi nomor paspor (atau KTP untuk wisatawan domestik)."],
      ["tanggal", !d.tanggal || d.tanggal < el.tanggal.min, "Pilih tanggal keberangkatan, minimal 3 hari dari hari ini."],
      ["peserta", d.peserta < 1 || d.peserta > 20, "Jumlah peserta antara 1 sampai 20 orang."],
      ["kamar", d.hotel !== "" && (d.kamar < 1 || d.kamar > 20), "Jumlah kamar antara 1 sampai 20."],
      ["malam", d.hotel !== "" && (d.malam < 1 || d.malam > 30), "Lama menginap antara 1 sampai 30 malam."],
      ["metode", d.metode === "", "Pilih salah satu metode pembayaran."],
      ["setuju", !d.setuju, "Anda perlu menyetujui syarat pemesanan."]
    ];
    aturan.forEach(function (a) {
      tampilError(a[0], a[1] ? a[2] : "");
      if (a[1]) valid = false;
    });
    return valid;
  }

  // ----- proses transaksi -----
  function prosesTransaksi(d) {
    const hasil = hitungBiaya(d);
    const transaksi = {
      kode: buatKodeBooking(),
      dibuat: new Date().toISOString(),
      data: d,
      hasil: hasil,
      status: "Menunggu pembayaran"
    };
    const riwayat = bacaRiwayat();
    riwayat.unshift(transaksi);
    simpanRiwayat(riwayat);
    return transaksi;
  }

  const teksMetode = {
    "Transfer Bank": "Detail rekening tujuan akan dikirim ke email Anda. Selesaikan transfer dalam 24 jam.",
    "Kartu Kredit": "Tautan pembayaran kartu kredit akan dikirim ke email Anda. Berlaku 24 jam.",
    "E-Wallet": "Kode pembayaran e-wallet akan dikirim ke email Anda. Berlaku 24 jam."
  };

  function tampilkanKonfirmasi(t) {
    const d = t.data;
    const paket = cariPaket(d.paket);
    const hotel = cariHotel(d.hotel);
    const baris = [
      ["Nama pemesan", d.nama],
      ["Email", d.email],
      ["Paket wisata", paket.nama + " (" + paket.durasi + ")"],
      ["Tanggal berangkat", formatTanggal(d.tanggal)],
      ["Jumlah peserta", d.peserta + " orang"],
      ["Hotel", hotel ? hotel.nama + " (" + d.kamar + " kamar, " + d.malam + " malam)" : "Tanpa hotel"],
      ["Metode pembayaran", d.metode],
      ["Subtotal", formatRupiah(t.hasil.subtotal)],
      ["Diskon", t.hasil.diskon > 0 ? "-" + formatRupiah(t.hasil.diskon) : "-"],
      ["Pajak & layanan (11%)", formatRupiah(t.hasil.pajak)],
      ["Total pembayaran", formatRupiah(t.hasil.total)]
    ];
    document.getElementById("kodeBooking").textContent = t.kode;
    document.getElementById("detailKonfirmasi").innerHTML = baris.map(function (b) {
      return "<tr><th scope=\"row\">" + b[0] + "</th><td>" + escapeHtml(b[1]) + "</td></tr>";
    }).join("");
    document.getElementById("petunjukBayar").textContent = teksMetode[d.metode];
    const kotak = document.getElementById("konfirmasi");
    kotak.hidden = false;
    kotak.scrollIntoView({ behavior: "smooth", block: "start" });
    kotak.focus();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const d = ambilData();
    if (!validasi(d)) {
      const pertama = form.querySelector(".error:not(:empty)");
      if (pertama) pertama.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const t = prosesTransaksi(d);
    tampilkanKonfirmasi(t);
    tampilkanRiwayat();
  });

  form.addEventListener("reset", function () {
    // tunggu reset bawaan selesai, lalu perbarui tampilan
    setTimeout(function () {
      kamarManual = false;
      form.querySelectorAll(".error").forEach(function (p) { p.textContent = ""; });
      sinkronHotel();
      perbaruiRingkasan();
    }, 0);
  });

  // ----- riwayat -----
  function tampilkanRiwayat() {
    const riwayat = bacaRiwayat();
    const body = document.getElementById("riwayatBody");
    const kosong = document.getElementById("riwayatKosong");
    const bungkus = document.getElementById("riwayatBungkus");
    const hapusSemua = document.getElementById("hapusSemua");

    bungkus.hidden = riwayat.length === 0;
    kosong.hidden = riwayat.length !== 0;
    hapusSemua.hidden = riwayat.length === 0;

    body.innerHTML = riwayat.map(function (t) {
      const p = cariPaket(t.data.paket);
      return "<tr><td><strong>" + t.kode + "</strong></td><td>" + p.nama + "</td><td>" +
        formatTanggal(t.data.tanggal) + '</td><td class="angka">' + t.data.peserta + '</td><td class="angka">' +
        formatRupiah(t.hasil.total) + "</td><td>" + t.status + '</td><td><button type="button" class="btn btn-kecil btn-reset" data-hapus="' +
        t.kode + '">Batalkan</button></td></tr>';
    }).join("");
  }

  document.getElementById("riwayatBody").addEventListener("click", function (e) {
    const kode = e.target.getAttribute("data-hapus");
    if (!kode) return;
    simpanRiwayat(bacaRiwayat().filter(function (t) { return t.kode !== kode; }));
    tampilkanRiwayat();
  });
  document.getElementById("hapusSemua").addEventListener("click", function () {
    simpanRiwayat([]);
    tampilkanRiwayat();
  });

  sinkronHotel();
  if (!el.kamar.value) el.kamar.value = 1;
  const p0 = cariPaket(el.paket.value);
  if (p0) el.malam.value = p0.malam;
  otomatisKamar();
  perbaruiRingkasan();
  tampilkanRiwayat();
}

function escapeHtml(teks) {
  return String(teks).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

/* ---------- JALANKAN ---------- */
document.addEventListener("DOMContentLoaded", function () {
  initMenu();
  initFilterBudaya();
  initFilterWisata();
  initPaket();
  initHotel();
  initTransaksi();
});

/* ---------- CADANGAN GAMBAR ----------
   Jika foto .jpg belum ada di folder images, otomatis tampil ilustrasi .svg bawaan. */
document.addEventListener("error", function (e) {
  const img = e.target;
  if (img.tagName === "IMG" && img.classList.contains("foto-budaya")) {
    img.remove();   // foto budaya tidak ada: tampilkan sampul batik
  } else if (img.tagName === "IMG" && /\.jpg$/.test(img.src)) {
    img.src = img.src.replace(/\.jpg$/, ".svg");
  }
}, true);
