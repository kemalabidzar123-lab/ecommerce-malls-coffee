// === SUPABASE ===
const supabaseClient = supabase.createClient(
  "https://yjafbxdynxcqsjhfsfpj.supabase.co",
  "sb_publishable_9L-JTH--4Na_2bwwNbtLuw_o3fuQ30W"
);

const categories = [
  { id:"latin-energy", name:"Latin Energy Series" },
  { id:"black", name:"Black Series" },
  { id:"non-coffee", name:"Non Coffee" },
  { id:"mocktail", name:"Mocktail" },
  { id:"brunch", name:"Brunch" },
];

let products = [];
const bundles = [
  { name:"Paket Energy Brunch", desc:"Latin Energy Kopi Susu + Dimsum Ayam (4 pcs)", price:30000, coret:36000, img:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700" },
  { name:"Paket Kenyang Latin", desc:"Nasi Ayam Sambal Matah Reguler + Americano Black", price:32000, coret:35000, img:"https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700" },
  { name:"Paket Ngemil Berdua", desc:"Pao Salted Egg + Pao Taro + Matcha Latte", price:38000, coret:44000, img:"https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=700" },
  { name:"Paket Seger Sore", desc:"Blue Ocean Mocktail + Dimsum Ayam (4 pcs)", price:33000, coret:38000, img:"https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=700" },
  { name:"Paket Anak Kos", desc:"Latin Energy Kopi Susu + Dimsum Ayam. Kenyang, melek, dompet aman.", price:29000, coret:36000, mahasiswa:true, img:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700" },
  { name:"Paket Nugas Kelompok", desc:"4 Latin Energy Kopi Susu buat satu meja.", price:59000, coret:72000, mahasiswa:true, img:"https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=700" },
  { name:"Paket Tanggal Tua", desc:"Black Series + Pao. Tunjukin KTM.", price:19000, coret:26000, mahasiswa:true, img:"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700" },
  { name:"Paket Begadang Skripsi", desc:"2 Black Series + Nasi Ayam Sambal Matah.", price:45000, coret:56000, mahasiswa:true, img:"https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700" }
];

let cartItems = [];
let kategoriAktif = "all";
const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
const NOMOR_WA = "6281234567890"; // GANTI nomor WA asli
const JAM_BUKA = 8, JAM_TUTUP = 22;
window.persenDiskon = 0;
window.kodePromoAktif = "";

// === MENU ===
async function loadMenu() {
  const { data, error } = await supabaseClient.from("products").select("*").order("id");
  if (error) { console.log("ERROR SUPABASE:", error); return; }
  products = data.map(p => ({ ...p, desc: p.description }));
  render();
}
const katBox = document.getElementById("kategori");
katBox.innerHTML = `<button class="active" onclick="filterMenu('all',this)">Semua</button>` +
  categories.map(c => `<button onclick="filterMenu('${c.id}',this)">${c.name}</button>`).join("");

function render() {
  const kata = document.getElementById("search").value.toLowerCase();
  const container = document.getElementById("menu-container");
  let ada = false;
  container.innerHTML = "";
  categories.forEach(cat => {
    if (kategoriAktif !== "all" && kategoriAktif !== cat.id) return;
    const items = products.filter(p => p.cat === cat.id && p.name.toLowerCase().includes(kata));
    if (!items.length) return;
    ada = true;
    container.innerHTML += `<h2 class="section-title">${cat.name}</h2>` + items.map(p => {
      const i = products.indexOf(p);
      const price = p.sizes ? p.sizes.Reguler : p.price;
      return `<div class="menu-item" data-nama="${p.name}">
        <div class="foto-wrap"><img src="${p.img}" alt="${p.name}"></div>
        <div class="menu-info"><h3>${p.name}</h3><p>${p.desc}</p>
        <p class="price">${rupiah(price)}</p></div>
        ${p.stock <= 0 ? `<span class="label-habis">HABIS</span>`
          : `<button class="btn-add" onclick="addToCart(${i})">+</button>`}
      </div>`;
    }).join("");
  });
  document.getElementById("kosong").style.display = ada ? "none" : "block";
}
function filterMenu(cat, btn) {
  kategoriAktif = cat;
  document.querySelectorAll(".kategori button").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  render();
}
function searchMenu(){ render(); }

// === KERANJANG ===
function tambahKeKeranjang(name, price, jumlah = 1, rincian = "") {
  const kunci = name + "|" + rincian;
  const sudahAda = cartItems.find(item => item.kunci === kunci);
  if (sudahAda) sudahAda.jumlah += jumlah;
  else cartItems.push({ kunci, name, price, jumlah, rincian });
  updateCart();
}
function addToCart(i){
  const p = products[i];
  tambahKeKeranjang(p.name, p.sizes ? p.sizes.Reguler : p.price);
}
function hitungTotal(){
  const subtotal = cartItems.reduce((t, item) => t + item.price * item.jumlah, 0);
  const diskon = Math.round(subtotal * (window.persenDiskon || 0));
  return { subtotal, diskon, total: subtotal - diskon };
}
function updateCart(){
  const { total } = hitungTotal();
  const jumlah = cartItems.reduce((t, item) => t + item.jumlah, 0);
  document.getElementById("cart-count").innerText = jumlah;
  document.getElementById("cart-total").innerText = total.toLocaleString("id-ID");
  document.getElementById("cart-total-bar").innerText = total.toLocaleString("id-ID");
  document.getElementById("cart-bar").style.display = cartItems.length ? "flex" : "none";
  document.getElementById("cart-items").innerHTML = cartItems.length
    ? cartItems.map((item,i)=>`
      <div class="cart-item baris-keranjang">
        <span><b>${item.jumlah}x ${item.name}</b>
        ${item.rincian ? `<br><small>${item.rincian}</small>` : ""}
        <br>${rupiah(item.price * item.jumlah)}</span>
        <button class="hapus" onclick="removeItem(${i})" aria-label="Hapus">×</button>
      </div>`).join("")
    : "Masih kosong";
}
function removeItem(i){ cartItems.splice(i,1); updateCart(); }
function toggleCart(){
  const b = document.getElementById("cart-box");
  b.style.display = b.style.display === "block" ? "none" : "block";
}

// === CHECKOUT: NAMA -> PAYMENT -> QR ===
function checkout(){
  if(!cartItems.length) return;
  document.getElementById("stepNama").style.display = "block";
  document.getElementById("stepPayment").style.display = "none";
  document.getElementById("stepQR").style.display = "none";
  document.getElementById("modalCheckout").style.display = "flex";
  setTimeout(() => document.getElementById("namaPesanan").focus(), 100);
}
function tutupCheckout(){ document.getElementById("modalCheckout").style.display = "none"; }
function kePayment(){
  const nama = document.getElementById("namaPesanan").value.trim();
  if(!nama){ alert("Isi nama pesanan dulu ya"); return; }
  document.getElementById("totalPayment").innerText = rupiah(hitungTotal().total);
  document.getElementById("stepNama").style.display = "none";
  document.getElementById("stepPayment").style.display = "block";
}
function kembaliKeNama(){
  document.getElementById("stepPayment").style.display = "none";
  document.getElementById("stepNama").style.display = "block";
}
function tampilQR(){
  const total = hitungTotal().total;
  document.getElementById("totalQR").innerText = rupiah(total);
  document.getElementById("gambarQR").src =
    "https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=" +
    encodeURIComponent("LATIN COFFEE - Total " + rupiah(total));
  document.getElementById("stepPayment").style.display = "none";
  document.getElementById("stepQR").style.display = "block";
}
function kembaliKePayment(){
  document.getElementById("stepQR").style.display = "none";
  document.getElementById("stepPayment").style.display = "block";
}
async function kirimOrder(metode){
  const nama = document.getElementById("namaPesanan").value.trim();
  const { diskon, total } = hitungTotal();
  const { data: { user } } = await supabaseClient.auth.getUser();
  if(!user){ alert("Log In dulu ya buat checkout"); tutupCheckout(); openModal('login'); return; }
  const { error } = await supabaseClient.from("orders").insert({
    user_id: user.id, customer_name: nama, items: cartItems, total: total
  });
  if(error) alert("Gagal simpan order: " + error.message);
  let text = `Halo Latin Coffee and Brunch, saya ${nama} mau pesan:\n`;
  cartItems.forEach(item => {
    text += `- ${item.jumlah}x ${item.name}` +
      (item.rincian ? ` (${item.rincian})` : "") +
      ` : ${rupiah(item.price * item.jumlah)}\n`;
  });
  if(diskon) text += `Diskon ${window.kodePromoAktif}: -${rupiah(diskon)}\n`;
  text += `\nPembayaran: ${metode}\nTotal: ${rupiah(total)}`;
  tutupCheckout();
  window.open(`https://wa.me/${NOMOR_WA}?text=` + encodeURIComponent(text));
}

// === AUTH: LOG IN / SIGN IN / LOYALTY SIGN ===
let modeForm = "login";
function openModal(mode){
  modeForm = mode;
  document.getElementById("nama").style.display = mode === "login" ? "none" : "block";
  document.getElementById("wa").style.display = mode === "member" ? "block" : "none";
  if(mode==="login"){ document.getElementById("modal-title").innerText="Log In"; document.getElementById("modal-desc").innerText="Log in ke akun Latin Coffee lo."; }
  if(mode==="register"){ document.getElementById("modal-title").innerText="Sign In"; document.getElementById("modal-desc").innerText="Bikin akun biar pesan lebih cepet."; }
  if(mode==="member"){ document.getElementById("modal-title").innerText="Loyalty Sign"; document.getElementById("modal-desc").innerText="Benefit: diskon 10% semua menu, promo ulang tahun, info menu baru duluan."; }
  document.getElementById("modal").style.display = "flex";
}
function closeModal(){ document.getElementById("modal").style.display = "none"; }
function aturTombolAuth(sudahLogin){
  const btn = document.getElementById("btnAuth");
  const loyalty = document.getElementById("btnLoyalty");
  btn.textContent = sudahLogin ? "Log Out" : "Log In";
  btn.onclick = sudahLogin ? logout : () => openModal('login');
  if(loyalty) loyalty.style.display =
    localStorage.getItem("loyaltySign") === "1" ? "" : "none";
}
async function logout(){
  await supabaseClient.auth.signOut();
  aturTombolAuth(false);
  if(window.tampilNotif) tampilNotif("Kamu sudah log out");
}
supabaseClient.auth.getSession().then(({data}) => aturTombolAuth(!!data.session));
async function submitForm(){
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  if(!email || !password){ alert("Email sama password isi dulu ya"); return; }
  let hasil;
  if(modeForm === "login") hasil = await supabaseClient.auth.signInWithPassword({ email, password });
  else hasil = await supabaseClient.auth.signUp({ email, password });
  if(hasil.error){ alert(hasil.error.message); return; }
  closeModal();
  if(modeForm === "member") localStorage.setItem("loyaltySign", "1");
  const { data: { session } } = await supabaseClient.auth.getSession();
  aturTombolAuth(!!session);
  if(!session){ alert("Cek email kamu buat konfirmasi, habis itu Log In ya"); return; }
  if(window.tampilNotif) tampilNotif(modeForm === "member"
    ? "Selamat, kamu resmi jadi Member Latin Coffee"
    : "Berhasil, selamat datang di Latin Coffee");
}

// === SLIDER ===
let slideKe = 0;
const slidesEl = document.getElementById("slides");
const totalSlide = slidesEl.children.length;
const dotsEl = document.getElementById("dots");
for (let i = 0; i < totalSlide; i++) {
  const d = document.createElement("i");
  d.onclick = () => pindahSlide(i);
  dotsEl.appendChild(d);
}
function pindahSlide(i) {
  slideKe = i;
  slidesEl.style.transform = `translateX(-${slideKe * 100}%)`;
  [...dotsEl.children].forEach((d, x) => d.classList.toggle("active", x === slideKe));
}
pindahSlide(0);
setInterval(() => pindahSlide((slideKe + 1) % totalSlide), 3000);

// === BUNDLING ===
const track = document.getElementById("bundle-track");
track.innerHTML = bundles.map((b, i) => `
  <div class="bundle-card" data-nama="${b.name}">
    <img src="${b.img}" alt="${b.name}">
    ${b.mahasiswa ? `<span class="label-mahasiswa">MAHASISWA</span>` : ""}
    <h3>${b.name}</h3><p>${b.desc}</p>
    <div class="bundle-price"><s>${rupiah(b.coret)}</s><b>${rupiah(b.price)}</b></div>
    <button class="btn-bundle" onclick="addBundle(${i})">Ambil Promo Ini</button>
  </div>`).join("");
function addBundle(i) {
  const b = bundles[i];
  tambahKeKeranjang(b.name, b.price);
  if (window.tampilNotif) tampilNotif(b.name + " masuk keranjang. Hemat " + rupiah(b.coret - b.price));
}

// === SHEET OPSI ===
document.addEventListener("click", (e) => {
  if (e.target.id !== "masukKeranjang") return;
  if (typeof menuDipilih === "undefined") return;
  e.stopPropagation();
  const ambil = (grup) => document.querySelector(`[data-grup='${grup}'] .opsi.aktif`)?.textContent.trim();
  const note = document.getElementById("sheetNote").value.trim() || null;
  let rincian = "";
  if (window.tipeMenu === "minuman") {
    const suhu = ambil("suhu");
    rincian = [suhu, ambil("gula"), suhu === "Hot" ? null : ambil("es"),
      menuDipilih.extraShot ? "Extra Shot" : null, note].filter(Boolean).join(", ");
  } else if (window.tipeMenu === "nasi") {
    rincian = [ambil("ukuran")?.replace(/ \+Rp[\d.]+/, ""),
      ...[...document.querySelectorAll(".opsi-makanan.aktif")]
        .map(o => o.textContent.replace(/ \+Rp[\d.]+/, "").trim()),
      note].filter(Boolean).join(", ");
  } else rincian = note || "";
  tambahKeKeranjang(menuDipilih.nama, totalSheet() / menuDipilih.jumlah, menuDipilih.jumlah, rincian);
  tutupSheet();
  if (window.tampilNotif) tampilNotif(menuDipilih.nama + " masuk keranjang");
}, true);

// === REKOMENDASI SEARCH ===
const kolomSearch = document.getElementById("search");
const kotakSaran = document.createElement("div");
kotakSaran.style.cssText =
  "position:fixed;z-index:9999;background:#fff;border:1px solid #d7defa;" +
  "border-radius:12px;box-shadow:0 16px 36px rgba(10,31,143,.2);" +
  "overflow:hidden;display:none;font-family:'Baloo 2',sans-serif";
document.body.appendChild(kotakSaran);
function posisikanSaran() {
  const r = kolomSearch.getBoundingClientRect();
  kotakSaran.style.left = r.left + "px";
  kotakSaran.style.top = (r.bottom + 8) + "px";
  kotakSaran.style.width = r.width + "px";
}
kolomSearch.addEventListener("input", () => {
  const kata = kolomSearch.value.trim().toLowerCase();
  if (!kata) { kotakSaran.style.display = "none"; return; }
  const hasil = [
    ...products.filter(p => p.name.toLowerCase().includes(kata))
      .map(p => ({ nama:p.name, harga:p.sizes ? p.sizes.Reguler : p.price, img:p.img })),
    ...bundles.filter(b => b.name.toLowerCase().includes(kata))
      .map(b => ({ nama:b.name, harga:b.price, img:b.img }))
  ].slice(0, 6);
  kotakSaran.innerHTML = hasil.length
    ? hasil.map(h => `
      <button onclick="lompatKeProduk('${h.nama.replace(/'/g, "\\'")}')"
        style="display:flex;align-items:center;gap:12px;width:100%;background:#fff;
        border:0;border-bottom:1px solid #eef0f7;padding:10px 12px;text-align:left;
        cursor:pointer;font-family:inherit;color:#0a1f8f">
        <img src="${h.img}" style="width:44px;height:44px;object-fit:cover;border-radius:8px">
        <span style="font-weight:700;font-size:15px">${h.nama}
          <small style="display:block;color:#7a8199">${rupiah(h.harga)}</small>
        </span></button>`).join("")
    : `<div style="padding:14px;color:#7a8199;font-weight:600">Produk tidak ketemu</div>`;
  posisikanSaran();
  kotakSaran.style.display = "block";
});
function lompatKeProduk(nama) {
  kotakSaran.style.display = "none";
  kolomSearch.value = "";
  kategoriAktif = "all";
  document.querySelectorAll(".kategori button").forEach((b, i) => b.classList.toggle("active", i === 0));
  render();
  const kartu = document.querySelector(`[data-nama="${nama}"]`);
  if (!kartu) return;
  kartu.scrollIntoView({ behavior:"smooth", block:"center", inline:"center" });
  kartu.classList.remove("disorot");
  void kartu.offsetWidth;
  kartu.classList.add("disorot");
  setTimeout(() => kartu.classList.remove("disorot"), 1800);
}
document.addEventListener("click", (e) => {
  if (e.target !== kolomSearch && !kotakSaran.contains(e.target)) kotakSaran.style.display = "none";
});
window.addEventListener("scroll", () => {
  if (kotakSaran.style.display === "block") posisikanSaran();
}, { passive:true });

// === FOTO CADANGAN ===
const FOTO_CADANGAN = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQiZd49ObWRPRmtkCtf3lx0WWPa9PquQtcDq1MGp14Y7iPbAVShq-uoRBoD&s=10";
document.addEventListener("error", (e) => {
  const el = e.target;
  if (el.tagName === "IMG" && !el.src.includes("1461023058943")) el.src = FOTO_CADANGAN;
}, true);

// === KODE PROMO ===
(function kodePromo() {
  const DAFTAR_KODE = { "LATIN10": 0.10, "MAHASISWA": 0.15, "NUGAS": 0.05 };
  const box = document.createElement("div");
  box.className = "kode-promo";
  box.innerHTML = `<input id="inputKode" placeholder="Kode promo" autocomplete="off">
    <button id="pakaiKode">Pakai</button><p id="pesanKode"></p>`;
  const items = document.getElementById("cart-items");
  items.parentNode.insertBefore(box, items);
  document.getElementById("pakaiKode").onclick = () => {
    const kode = document.getElementById("inputKode").value.trim().toUpperCase();
    const pesan = document.getElementById("pesanKode");
    if (DAFTAR_KODE[kode]) {
      window.persenDiskon = DAFTAR_KODE[kode];
      window.kodePromoAktif = kode;
      pesan.textContent = `Kode ${kode} aktif, diskon ${DAFTAR_KODE[kode] * 100}%`;
      pesan.className = "berhasil";
    } else {
      window.persenDiskon = 0;
      window.kodePromoAktif = "";
      pesan.textContent = "Kode tidak ketemu";
      pesan.className = "gagal";
    }
    updateCart();
  };
})();

// === RESERVASI DAN LOKASI ===
(function reservasiDanLokasi() {
  const hariIni = new Date().toISOString().split("T")[0];
  const section = document.createElement("section");
  section.className = "reservasi";
  section.innerHTML = `
    <h2>Reservasi Meja</h2>
    <p>Buat nugas kelompok atau kumpul santai, amankan meja kamu.</p>
    <label>Nama<input id="rsvNama" placeholder="Nama kamu"></label>
    <div class="rsv-baris">
      <label>Tanggal<input id="rsvTanggal" type="date" min="${hariIni}" value="${hariIni}"></label>
      <label>Jam<input id="rsvJam" type="time" value="19:00"></label>
      <label>Orang<input id="rsvOrang" type="number" min="1" max="20" value="4"></label>
    </div>
    <button id="kirimReservasi">Kirim Reservasi ke WhatsApp</button>
    <h2 class="judul-lokasi">Lokasi dan Jam Buka</h2>
    <p>Latin Coffee and Brunch<br>Buka setiap hari jam ${JAM_BUKA}.00 sampai ${JAM_TUTUP}.00</p>
    <a class="btn-rute" target="_blank" rel="noopener"
       href="https://www.google.com/maps/search/?api=1&query=Latin+Coffee+and+Brunch">Rute ke Sini</a>`;
  document.querySelector("main").after(section);
  document.getElementById("kirimReservasi").onclick = () => {
    const nama = document.getElementById("rsvNama").value.trim();
    if (!nama) { document.getElementById("rsvNama").focus(); return; }
    const teks = `Halo Latin Coffee and Brunch, saya ${nama} mau reservasi meja.\n` +
      `Tanggal: ${document.getElementById("rsvTanggal").value}\n` +
      `Jam: ${document.getElementById("rsvJam").value}\n` +
      `Jumlah: ${document.getElementById("rsvOrang").value} orang`;
    window.open(`https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(teks)}`);
  };
})();

loadMenu();