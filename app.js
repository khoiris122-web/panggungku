"use strict";
/* Panggungku — versi publik statis.
   Semua data (akun, katalog, pesanan, pembayaran) disimpan di localStorage
   browser ini. Pembayaran hanya tercatat di sistem demo, belum terhubung
   ke payment gateway asli. */

const LS = { users:"panggungku_users_v1", stages:"panggungku_stages_v1",
             orders:"panggungku_orders_v1", session:"panggungku_session_v1" };
const TRACK_STEPS = ["Pesanan dibuat","Menunggu pembayaran","Terkonfirmasi",
                     "Persiapan vendor","Acara berlangsung","Selesai"];
const ADDONS = [
  {id:"sound", name:"Sound system lengkap", price:750000},
  {id:"lighting", name:"Lighting panggung", price:500000},
  {id:"dekorasi", name:"Dekorasi & backdrop", price:1200000},
  {id:"dokumentasi", name:"Dokumentasi foto/video", price:900000},
  {id:"genset", name:"Genset cadangan", price:600000},
  {id:"kursi", name:"100 kursi tamu", price:400000}
];
const PAY_METHODS = ["QRIS","E-wallet","Virtual Account","Kartu kredit/debit","Transfer bank"];

function seedStages(){
  const rows = [
    ["Pelaminan Klasik","Pernikahan","Yogyakarta",4500000,300,"Jogja Stage Pro","💐","linear-gradient(135deg,#9d174d,#f59e0b)",4.9,["Backdrop ukiran","Lighting warm","Karpet merah","Ruang rias"]],
    ["Panggung Konser Outdoor","Konser","Jakarta",15000000,3000,"Nusantara Live","🎸","linear-gradient(135deg,#1e3a8a,#7c3aed)",4.8,["Truss aluminium","Line array","LED screen","Barikade"]],
    ["Panggung Festival Kota","Festival","Surabaya",12000000,2000,"Nusantara Live","🎪","linear-gradient(135deg,#065f46,#f59e0b)",4.7,["Atap rigging","Sound festival","Tenda booth","Genset"]],
    ["Panggung Portable Mini","Portable","Bandung",1800000,100,"Bandung Event Gear","🧩","linear-gradient(135deg,#0f766e,#38bdf8)",4.6,["Bongkar pasang cepat","Karpet","Tangga akses"]],
    ["Panggung Seminar Hotel","Seminar","Jakarta",3500000,250,"Nusantara Live","🎤","linear-gradient(135deg,#334155,#b45309)",4.8,["Backdrop LED","Podium","Mic wireless","Kursi theater"]],
    ["Panggung Wisuda Kampus","Wisuda","Yogyakarta",5000000,800,"Jogja Stage Pro","🎓","linear-gradient(135deg,#7c2d12,#dc2626)",4.9,["Backdrop kampus","Lighting","Sound aula","Karpet biru"]],
    ["Panggung Akustik Kafe","Akustik","Yogyakarta",1200000,60,"Jogja Stage Pro","🎻","linear-gradient(135deg,#92400e,#65a30d)",4.7,["Sound akustik","Lampu gantung","Backdrop kayu"]],
    ["Pelaminan Modern Garden","Pernikahan","Semarang",6000000,400,"Semarang Dekor Stage","🌸","linear-gradient(135deg,#be185d,#fb923c)",4.8,["Taman bunga","Pergola","Lighting garden","Photobooth"]],
    ["Panggung Dangdut Rakyat","Konser","Solo",7000000,1500,"Solo Sound Stage","🪩","linear-gradient(135deg,#6d28d9,#ec4899)",4.6,["Sound horeg","Lighting moving","Panggung 8x6 m"]],
    ["Panggung Portable Sekolah","Portable","Malang",1500000,150,"Malang Event Gear","🏫","linear-gradient(135deg,#0369a1,#22c55e)",4.5,["Ringan & aman","Karpet","Backdrop polos"]],
    ["Panggung Konferensi Bisnis","Seminar","Surabaya",8000000,500,"Nusantara Live","💼","linear-gradient(135deg,#111827,#2563eb)",4.9,["LED wall","Interpretasi booth","Mic konferensi","Live streaming"]],
    ["Panggung Festival Budaya","Festival","Denpasar",10000000,1200,"Bali Stage Works","🛕","linear-gradient(135deg,#991b1b,#f97316)",4.9,["Dekorasi Bali","Gamelan set","Lighting malam","Tenda VIP"]]
  ];
  return rows.map((r,i)=>({ id:"stg-"+(i+1), name:r[0], category:r[1], city:r[2], price:r[3],
    capacity:r[4], vendor:r[5], icon:r[6], gradient:r[7], rating:r[8], facilities:r[9],
    desc:"Panggung "+r[1].toLowerCase()+" di "+r[2]+" dengan kapasitas hingga "+r[4].toLocaleString("id-ID")+
         " orang. Cocok untuk acara yang rapi, aman, dan berkesan. Harga sewa per hari, belum termasuk add-on.",
    status:"active", blockedDates: i===0 ? ["2026-12-25"] : [] }));
}
function seedUsers(){
  return [
    {name:"Aris Customer", email:"customer@panggungku.id", password:"demo123", role:"customer", vendorName:""},
    {name:"Jogja Stage Pro", email:"vendor@panggungku.id", password:"demo123", role:"vendor", vendorName:"Jogja Stage Pro"},
    {name:"Admin Panggungku", email:"admin@panggungku.id", password:"demo123", role:"admin", vendorName:""}
  ];
}
function seedOrders(stages){
  const s = stages[0];
  return [{ id:"ord-seed-1", code:"PGK-261220-1001", customerName:"Aris Customer",
    customerEmail:"customer@panggungku.id", stageId:s.id, stageName:s.name, vendor:s.vendor,
    date:"2026-12-20", time:"09:00", days:1, guests:250, eventName:"Resepsi pernikahan",
    notes:"Mohon backdrop siap H-1 sore.", addons:["sound","lighting"],
    total:s.price+1250000, paid:Math.round((s.price+1250000)*0.3), payType:"DP 30%",
    payMethod:"QRIS", status:2, createdAt:"2026-12-14T03:00:00.000Z" }];
}
function load(key, seedFn){
  try{ const raw = localStorage.getItem(key); if(raw) return JSON.parse(raw); }catch(e){}
  const data = seedFn(); save(key,data); return data;
}
function save(key,data){ try{ localStorage.setItem(key, JSON.stringify(data)); }catch(e){} }

let stages = load(LS.stages, seedStages);
let users  = load(LS.users, seedUsers);
let orders = load(LS.orders, ()=>seedOrders(stages));
let sessionEmail = load(LS.session, ()=>null);

let view = "home", viewParam = null;
let authTab = "login";
let filters = { q:"", category:"", city:"", maxPrice:"", minCapacity:"", sort:"populer" };
let detailMonthOffset = 0, detailDate = "";
let scheduleMonthOffset = 0;
let editingStageId = null;

const $ = id => document.getElementById(id);
const esc = s => String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rp = n => "Rp" + Number(n||0).toLocaleString("id-ID");
const me = () => users.find(u=>u.email===sessionEmail) || null;
const stageById = id => stages.find(s=>s.id===id);
const addonById = id => ADDONS.find(a=>a.id===id);
function fmtDate(iso){
  if(!iso) return "-";
  const d = new Date(iso+"T00:00:00");
  return d.toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
}
function todayIso(){ const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function toast(msg){ const t=$("toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),3200); }
function persist(){ save(LS.stages,stages); save(LS.users,users); save(LS.orders,orders); save(LS.session,sessionEmail); }
function bookedDates(stageId){ return orders.filter(o=>o.stageId===stageId && o.status<5).map(o=>o.date); }
function isDateTaken(stage, iso){ return bookedDates(stage.id).includes(iso) || (stage.blockedDates||[]).includes(iso); }
function roleLabel(r){ return r==="customer"?"Customer":r==="vendor"?"Vendor":"Admin"; }
function statusBadge(o){
  const cls = o.status>=5?"ok":o.status===1?"warn":o.status===0?"grey":"info";
  return '<span class="badge '+cls+'">'+esc(TRACK_STEPS[o.status])+"</span>";
}
function stageStatusBadge(s){
  if(s.status==="active") return '<span class="badge ok">Aktif</span>';
  if(s.status==="pending") return '<span class="badge warn">Menunggu persetujuan</span>';
  return '<span class="badge grey">Nonaktif</span>';
}

function go(v,param){ view=v; viewParam=param||null; window.scrollTo({top:0}); render(); }
function requireLogin(next){
  if(me()) return true;
  toast("Silakan masuk dulu ya.");
  view="auth"; viewParam=next||null; render(); return false;
}

function renderNav(){
  const u = me();
  const links = [["home","Beranda"],["search","Cari Panggung"],["flow","Alur Sistem"]];
  if(u && u.role==="customer") links.push(["customer","Dashboard"],["tracking","Tracking Pesanan"]);
  if(u && u.role==="vendor") links.push(["vendor","Dashboard Vendor"],["manage","Kelola Panggung"],["schedule","Kalender Jadwal"]);
  if(u && u.role==="admin") links.push(["admin","Dashboard Admin"],["manage","Kelola Panggung"],["schedule","Kalender Jadwal"]);
  $("mainNav").innerHTML = links.map(l=>
    '<button class="nav-link'+(view===l[0]?" active":"")+'" onclick="go(\''+l[0]+'\')">'+l[1]+"</button>").join("");
  $("sessionBox").innerHTML = u
    ? '<span class="session-name">'+esc(u.name)+'</span><span class="badge">'+roleLabel(u.role)+'</span>'+
      '<button class="btn secondary small" onclick="logout()">Keluar</button>'
    : '<button class="btn small" onclick="go(\'auth\')">Masuk</button>';
}
function render(){
  renderNav();
  const app = $("app");
  const views = { home:viewHome, auth:viewAuth, search:viewSearch, detail:viewDetail,
    booking:viewBooking, payment:viewPayment, tracking:viewTracking, customer:viewCustomer,
    vendor:viewVendor, admin:viewAdmin, manage:viewManage, schedule:viewSchedule, flow:viewFlow };
  app.innerHTML = (views[view]||viewHome)();
}
function stageCard(s){
  return '<article class="stage-card">'+
    '<div class="stage-cover" style="background:'+esc(s.gradient)+'">'+esc(s.icon)+
      '<span class="cover-cat">'+esc(s.category)+"</span></div>"+
    '<div class="stage-body"><h3>'+esc(s.name)+"</h3>"+
    '<div class="meta">📍 '+esc(s.city)+" · 👥 maks. "+s.capacity.toLocaleString("id-ID")+" orang · ⭐ "+s.rating+"</div>"+
    '<div class="meta">Vendor: '+esc(s.vendor)+"</div>"+
    '<div class="price">'+rp(s.price)+' <small>/ hari</small></div>'+
    '<div class="btn-row"><button class="btn small" onclick="openDetail(\''+s.id+'\')">Lihat detail</button></div>'+
    "</div></article>";
}
function viewHome(){
  const featured = stages.filter(s=>s.status==="active").slice(0,6);
  return '<section class="hero"><h1>Panggung impian untuk acaramu, tinggal pesan.</h1>'+
    "<p>Cari panggung pernikahan, konser, festival, seminar, wisuda, dan lainnya di berbagai kota Indonesia. "+
    "Pilih tanggal, tambah add-on, bayar DP atau lunas, lalu pantau pesanannya.</p>"+
    '<div class="hero-actions"><button class="btn" onclick="go(\'search\')">🔎 Cari panggung</button>'+
    '<button class="btn secondary" onclick="go(\'flow\')">Lihat alur sistem</button></div></section>'+
    '<section class="section"><div class="section-head"><h2>Panggung pilihan</h2>'+
    '<button class="btn secondary small" onclick="go(\'search\')">Lihat semua</button></div>'+
    '<div class="grid">'+featured.map(stageCard).join("")+"</div></section>"+
    '<section class="section"><div class="grid-2">'+
    '<div class="card"><h3>🎉 Untuk customer</h3><p class="muted">Filter berdasarkan kota, kategori, harga, dan kapasitas. Kalender ketersediaan membantu memilih tanggal yang masih kosong.</p></div>'+
    '<div class="card"><h3>🏗️ Untuk vendor & admin</h3><p class="muted">Vendor mengelola panggung dan memblokir tanggal; admin menyetujui panggung baru dan memantau seluruh pesanan.</p></div>'+
    "</div></section>";
}

/* ---------------- Auth ---------------- */
function setAuthTab(t){ authTab=t; render(); }
function viewAuth(){
  const loginForm =
    '<form onsubmit="doLogin(event)">'+
    '<label class="field"><span>Email</span><input type="email" id="loginEmail" required placeholder="nama@email.com"></label>'+
    '<label class="field"><span>Kata sandi</span><input type="password" id="loginPassword" required placeholder="Kata sandi"></label>'+
    '<button class="btn" type="submit" style="width:100%">Masuk</button></form>';
  const registerForm =
    '<form onsubmit="doRegister(event)">'+
    '<label class="field"><span>Nama lengkap / nama usaha</span><input type="text" id="regName" required placeholder="Nama kamu"></label>'+
    '<label class="field"><span>Email</span><input type="email" id="regEmail" required placeholder="nama@email.com"></label>'+
    '<label class="field"><span>Kata sandi</span><input type="password" id="regPassword" required minlength="6" placeholder="Minimal 6 karakter"></label>'+
    '<label class="field"><span>Daftar sebagai</span><select id="regRole">'+
      '<option value="customer">Customer (penyewa panggung)</option>'+
      '<option value="vendor">Vendor (pemilik panggung)</option></select></label>'+
    '<button class="btn" type="submit" style="width:100%">Daftar & masuk</button></form>';
  return '<div class="auth-wrap">'+
    '<section class="auth-side"><h1>Selamat datang di Panggungku 🎭</h1>'+
    "<p>Masuk untuk memesan panggung, mengelola panggung sebagai vendor, atau memantau sistem sebagai admin.</p>"+
    '<div class="chips"><span class="chip">12 panggung contoh</span><span class="chip">DP 30% / lunas</span><span class="chip">Tracking 6 tahap</span></div></section>'+
    '<section class="card"><div class="tabs">'+
      '<button class="'+(authTab==="login"?"active":"")+'" onclick="setAuthTab(\'login\')">Login</button>'+
      '<button class="'+(authTab==="register"?"active":"")+'" onclick="setAuthTab(\'register\')">Register</button></div>'+
      (authTab==="login"?loginForm:registerForm)+
      '<div class="demo-box"><strong>Akun demo satu ketuk</strong>'+
      '<p class="small muted" style="margin:6px 0 10px">Untuk mencoba alur customer, vendor, dan admin tanpa daftar.</p>'+
      '<div class="btn-row" style="margin-top:0">'+
      '<button class="btn secondary small" onclick="demoLogin(\'customer\')">👤 Demo Customer</button>'+
      '<button class="btn secondary small" onclick="demoLogin(\'vendor\')">🏗️ Demo Vendor</button>'+
      '<button class="btn secondary small" onclick="demoLogin(\'admin\')">🛡️ Demo Admin</button>'+
      "</div></div></section></div>";
}
function afterLogin(){
  const u = me();
  toast("Halo, "+u.name+"!");
  go(u.role==="customer"?"customer":u.role==="vendor"?"vendor":"admin");
}
function doLogin(ev){
  ev.preventDefault();
  const email=$("loginEmail").value.trim().toLowerCase(), pass=$("loginPassword").value;
  const u=users.find(x=>x.email===email && x.password===pass);
  if(!u){ toast("Email atau kata sandi salah."); return; }
  sessionEmail=u.email; persist(); afterLogin();
}
function doRegister(ev){
  ev.preventDefault();
  const name=$("regName").value.trim(), email=$("regEmail").value.trim().toLowerCase(),
        pass=$("regPassword").value, role=$("regRole").value;
  if(users.some(x=>x.email===email)){ toast("Email sudah terdaftar. Silakan login."); return; }
  users.push({name,email,password:pass,role,vendorName:role==="vendor"?name:""});
  sessionEmail=email; persist(); afterLogin();
}
function demoLogin(role){
  const u=users.find(x=>x.role===role);
  if(!u){ toast("Akun demo tidak ditemukan."); return; }
  sessionEmail=u.email; persist(); afterLogin();
}
function logout(){ sessionEmail=null; persist(); toast("Sampai jumpa!"); go("home"); }

/* ---------------- Search & detail ---------------- */
function setFilter(key,value){ filters[key]=value; render(); }
function resetFilters(){ filters={q:"",category:"",city:"",maxPrice:"",minCapacity:"",sort:"populer"}; render(); }
function filteredStages(){
  let list=stages.filter(s=>s.status==="active");
  const q=filters.q.trim().toLowerCase();
  if(q) list=list.filter(s=>(s.name+" "+s.category+" "+s.city+" "+s.vendor).toLowerCase().includes(q));
  if(filters.category) list=list.filter(s=>s.category===filters.category);
  if(filters.city) list=list.filter(s=>s.city===filters.city);
  if(filters.maxPrice) list=list.filter(s=>s.price<=Number(filters.maxPrice));
  if(filters.minCapacity) list=list.filter(s=>s.capacity>=Number(filters.minCapacity));
  if(filters.sort==="termurah") list.sort((a,b)=>a.price-b.price);
  else if(filters.sort==="termahal") list.sort((a,b)=>b.price-a.price);
  else if(filters.sort==="kapasitas") list.sort((a,b)=>b.capacity-a.capacity);
  else list.sort((a,b)=>b.rating-a.rating);
  return list;
}
function viewSearch(){
  const cats=[...new Set(stages.map(s=>s.category))].sort();
  const cities=[...new Set(stages.map(s=>s.city))].sort();
  const list=filteredStages();
  const opt=(v,cur,label)=>'<option value="'+esc(v)+'"'+(String(cur)===String(v)?" selected":"")+">"+esc(label)+"</option>";
  return '<div class="section-head"><div><h2 class="page-title">Pencarian & Filter Panggung</h2>'+
    '<p class="muted" style="margin:4px 0 0">'+list.length+" panggung ditemukan dari katalog contoh.</p></div></div>"+
    '<section class="filters"><div class="form-grid">'+
    '<label class="field"><span>Kata kunci</span><input type="text" value="'+esc(filters.q)+'" placeholder="Nama, vendor, kota…" oninput="filters.q=this.value;renderSearchResults()"></label>'+
    '<label class="field"><span>Kategori</span><select onchange="setFilter(\'category\',this.value)">'+opt("",filters.category,"Semua kategori")+cats.map(c=>opt(c,filters.category,c)).join("")+"</select></label>"+
    '<label class="field"><span>Kota</span><select onchange="setFilter(\'city\',this.value)">'+opt("",filters.city,"Semua kota")+cities.map(c=>opt(c,filters.city,c)).join("")+"</select></label>"+
    '<label class="field"><span>Harga maks. / hari</span><select onchange="setFilter(\'maxPrice\',this.value)">'+
      opt("",filters.maxPrice,"Semua harga")+opt(2000000,filters.maxPrice,"≤ Rp2 juta")+opt(5000000,filters.maxPrice,"≤ Rp5 juta")+
      opt(10000000,filters.maxPrice,"≤ Rp10 juta")+opt(20000000,filters.maxPrice,"≤ Rp20 juta")+"</select></label>"+
    '<label class="field"><span>Kapasitas minimal</span><select onchange="setFilter(\'minCapacity\',this.value)">'+
      opt("",filters.minCapacity,"Semua kapasitas")+opt(100,filters.minCapacity,"≥ 100 orang")+opt(300,filters.minCapacity,"≥ 300 orang")+
      opt(1000,filters.minCapacity,"≥ 1.000 orang")+opt(2000,filters.minCapacity,"≥ 2.000 orang")+"</select></label>"+
    '<label class="field"><span>Urutkan</span><select onchange="setFilter(\'sort\',this.value)">'+
      opt("populer",filters.sort,"Paling populer")+opt("termurah",filters.sort,"Harga termurah")+
      opt("termahal",filters.sort,"Harga termahal")+opt("kapasitas",filters.sort,"Kapasitas terbesar")+"</select></label>"+
    '</div><button class="btn secondary small" onclick="resetFilters()">Reset filter</button></section>'+
    '<div id="searchResults">'+searchResultsHtml(list)+"</div>";
}
function searchResultsHtml(list){
  if(!list.length) return '<div class="card empty"><span class="big">🔍</span>Tidak ada panggung yang cocok. Coba longgarkan filternya ya.</div>';
  return '<div class="grid">'+list.map(stageCard).join("")+"</div>";
}
function renderSearchResults(){ const el=$("searchResults"); if(el) el.innerHTML=searchResultsHtml(filteredStages()); }
function openDetail(id){ detailMonthOffset=0; detailDate=""; go("detail",id); }
function calendarHtml(stage, offset, onPick){
  const base=new Date(); base.setDate(1); base.setMonth(base.getMonth()+offset);
  const year=base.getFullYear(), month=base.getMonth();
  const firstDow=(new Date(year,month,1).getDay()+6)%7; // Senin = 0
  const days=new Date(year,month+1,0).getDate();
  const booked=bookedDates(stage.id), blocked=stage.blockedDates||[], today=todayIso();
  let cells=["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map(d=>'<div class="cal-dow">'+d+"</div>").join("");
  for(let i=0;i<firstDow;i++) cells+='<div class="cal-day empty"></div>';
  for(let d=1;d<=days;d++){
    const iso=year+"-"+String(month+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
    let cls="cal-day", label="", click="";
    if(iso<today) cls+=" past";
    else if(booked.includes(iso)){ cls+=" booked"; label="<small>Terpesan</small>"; }
    else if(blocked.includes(iso)){ cls+=" blocked"; label="<small>Diblokir</small>"; }
    else { cls+=" free"; if(iso===detailDate) cls+=" selected"; click=' onclick="'+onPick+"('"+iso+"')\""; }
    cells+='<div class="'+cls+'"'+click+">"+d+label+"</div>";
  }
  const title=base.toLocaleDateString("id-ID",{month:"long",year:"numeric"});
  return '<div class="cal-head"><button class="btn secondary small" onclick="shiftDetailMonth(-1)">‹</button>'+
    "<strong>"+title+'</strong><button class="btn secondary small" onclick="shiftDetailMonth(1)">›</button></div>'+
    '<div class="calendar">'+cells+"</div>"+
    '<div class="legend"><span><i style="background:#fff"></i>Tersedia</span>'+
    '<span><i style="background:#fee2e2"></i>Terpesan</span><span><i style="background:#e5e7eb"></i>Diblokir vendor</span></div>';
}
function shiftDetailMonth(n){ detailMonthOffset=Math.max(0,detailMonthOffset+n); render(); }
function pickDetailDate(iso){ detailDate=iso; render(); }
function viewDetail(){
  const s=stageById(viewParam);
  if(!s) return '<div class="card empty"><span class="big">🎭</span>Panggung tidak ditemukan.</div>';
  return '<button class="btn ghost small" onclick="go(\'search\')">← Kembali ke pencarian</button>'+
    '<div class="detail-cover" style="background:'+esc(s.gradient)+'">'+esc(s.icon)+
    '<span class="cover-cat">'+esc(s.category)+" · "+esc(s.city)+"</span></div>"+
    '<div class="grid-2"><section class="card"><h2 class="page-title">'+esc(s.name)+"</h2>"+
    '<p class="meta">📍 '+esc(s.city)+" · 👥 kapasitas "+s.capacity.toLocaleString("id-ID")+" orang · ⭐ "+s.rating+"</p>"+
    '<p class="meta">Vendor: <strong>'+esc(s.vendor)+"</strong></p><p>"+esc(s.desc)+"</p>"+
    "<h3>Fasilitas</h3><div class=\"chips\">"+s.facilities.map(f=>'<span class="chip">'+esc(f)+"</span>").join("")+"</div>"+
    '<p class="price" style="margin-top:16px">'+rp(s.price)+' <small>/ hari</small></p></section>'+
    '<section class="card"><h3 style="margin-top:0">Kalender ketersediaan</h3>'+
    calendarHtml(s,detailMonthOffset,"pickDetailDate")+
    (detailDate?'<p class="notice info">Tanggal dipilih: <strong>'+fmtDate(detailDate)+"</strong></p>"
               :'<p class="muted small">Ketuk tanggal yang tersedia untuk memilihnya.</p>')+
    '<button class="btn" style="width:100%" onclick="startBooking(\''+s.id+'\')">Pesan panggung ini</button>'+
    "</section></div>";
}

/* ---------------- Booking & payment ---------------- */
function startBooking(stageId){
  if(!requireLogin("booking")) return;
  if(me().role!=="customer"){ toast("Hanya customer yang bisa membuat pesanan. Masuk sebagai customer/demo customer ya."); return; }
  go("booking",stageId);
}
function bookingTotal(stage){
  const days=Math.max(1,Number(($("bkDays")||{}).value||1));
  let total=stage.price*days;
  document.querySelectorAll(".addon-check:checked").forEach(c=>{ total+=addonById(c.value).price; });
  return total;
}
function refreshBookingTotal(){
  const s=stageById(viewParam); if(!s) return;
  const el=$("bkTotal"); if(el) el.textContent=rp(bookingTotal(s));
  const dp=$("bkDp"); if(dp) dp.textContent=rp(Math.round(bookingTotal(s)*0.3));
}
function viewBooking(){
  const s=stageById(viewParam), u=me();
  if(!s) return '<div class="card empty">Panggung tidak ditemukan.</div>';
  if(!u) return '<div class="card empty"><span class="big">🔐</span>Silakan masuk sebagai customer dulu.<div class="btn-row" style="justify-content:center"><button class="btn" onclick="go(\'auth\')">Ke halaman login</button></div></div>';
  return '<button class="btn ghost small" onclick="openDetail(\''+s.id+'\')">← Kembali ke detail</button>'+
    '<h2 class="page-title">Form Pemesanan</h2><p class="muted">'+esc(s.name)+" · "+esc(s.city)+" · "+rp(s.price)+" / hari</p>"+
    '<div class="grid-2"><section class="card"><form onsubmit="submitBooking(event)">'+
    '<label class="field"><span>Nama acara</span><input type="text" id="bkEvent" required placeholder="Contoh: Resepsi pernikahan"></label>'+
    '<div class="form-grid">'+
    '<label class="field"><span>Tanggal acara</span><input type="date" id="bkDate" required min="'+todayIso()+'" value="'+esc(detailDate)+'"></label>'+
    '<label class="field"><span>Jam mulai</span><input type="time" id="bkTime" required value="09:00"></label>'+
    '<label class="field"><span>Durasi (hari)</span><input type="number" id="bkDays" min="1" max="7" value="1" onchange="refreshBookingTotal()"></label>'+
    '<label class="field"><span>Perkiraan tamu</span><input type="number" id="bkGuests" min="1" max="'+s.capacity+'" value="100"></label></div>'+
    "<h3>Add-on</h3>"+
    ADDONS.map(a=>'<label class="checkline"><input type="checkbox" class="addon-check" value="'+a.id+'" onchange="refreshBookingTotal()">'+
      '<span class="grow"><strong>'+esc(a.name)+'</strong></span><span>'+rp(a.price)+"</span></label>").join("")+
    '<label class="field"><span>Catatan untuk vendor</span><textarea id="bkNotes" placeholder="Kebutuhan khusus, rundown singkat, dll."></textarea></label>'+
    '<button class="btn" type="submit" style="width:100%">Buat pesanan & lanjut pembayaran</button></form></section>'+
    '<aside class="card"><h3 style="margin-top:0">Ringkasan</h3>'+
    '<div class="summary-row"><span>'+esc(s.name)+"</span><span>"+rp(s.price)+" / hari</span></div>"+
    '<div class="summary-row"><span>Kapasitas</span><span>'+s.capacity.toLocaleString("id-ID")+" orang</span></div>"+
    '<div class="summary-row"><span>Vendor</span><span>'+esc(s.vendor)+"</span></div>"+
    '<div class="summary-row total"><span>Total</span><span id="bkTotal">'+rp(s.price)+"</span></div>"+
    '<p class="muted small">DP 30% = <strong id="bkDp">'+rp(Math.round(s.price*0.3))+"</strong>. Pelunasan bisa dilakukan sebelum hari acara.</p>"+
    '<div class="notice">Pembayaran di versi ini hanya <strong>tercatat di browser ini</strong> (localStorage) dan belum terhubung ke payment gateway asli.</div>'+
    "</aside></div>";
}
function submitBooking(ev){
  ev.preventDefault();
  const s=stageById(viewParam), u=me();
  const date=$("bkDate").value;
  if(!date){ toast("Pilih tanggal acara dulu ya."); return; }
  if(isDateTaken(s,date)){ toast("Tanggal itu sudah terpesan/diblokir. Pilih tanggal lain ya."); return; }
  const addons=[...document.querySelectorAll(".addon-check:checked")].map(c=>c.value);
  const total=bookingTotal(s);
  const code="PGK-"+date.replaceAll("-","").slice(2)+"-"+Math.floor(1000+Math.random()*9000);
  const order={ id:"ord-"+Date.now(), code, customerName:u.name, customerEmail:u.email,
    stageId:s.id, stageName:s.name, vendor:s.vendor, date, time:$("bkTime").value,
    days:Math.max(1,Number($("bkDays").value||1)), guests:Number($("bkGuests").value||0),
    eventName:$("bkEvent").value.trim(), notes:$("bkNotes").value.trim(), addons,
    total, paid:0, payType:"", payMethod:"", status:1, createdAt:new Date().toISOString() };
  orders.unshift(order); persist();
  toast("Pesanan "+code+" dibuat.");
  go("payment",order.id);
}
function orderById(id){ return orders.find(o=>o.id===id); }
function viewPayment(){
  const o=orderById(viewParam);
  if(!o) return '<div class="card empty">Pesanan tidak ditemukan.</div>';
  const remaining=o.total-o.paid;
  if(remaining<=0) return '<div class="card empty"><span class="big">✅</span>Pesanan <strong>'+esc(o.code)+
    '</strong> sudah lunas.<div class="btn-row" style="justify-content:center"><button class="btn" onclick="go(\'tracking\',\''+o.id+'\')">Lihat tracking</button></div></div>';
  const dp=Math.round(o.total*0.3);
  return '<h2 class="page-title">Pembayaran</h2><p class="muted">Pesanan '+esc(o.code)+" · "+esc(o.stageName)+"</p>"+
    '<div class="grid-2"><section class="card"><form onsubmit="submitPayment(event)">'+
    "<h3 style=\"margin-top:0\">Pilih nominal</h3>"+
    '<label class="radio-card"><input type="radio" name="payType" value="DP 30%" checked onchange="refreshPayAmount()">'+
      '<span><strong>DP 30%</strong><br><span class="muted small">Bayar sebagian dulu, sisanya sebelum acara.</span></span></label>'+
    '<label class="radio-card"><input type="radio" name="payType" value="Lunas" onchange="refreshPayAmount()">'+
      '<span><strong>Lunas</strong><br><span class="muted small">Bayar penuh sekarang, beres.</span></span></label>'+
    "<h3>Metode pembayaran</h3>"+
    PAY_METHODS.map((m,i)=>'<label class="radio-card"><input type="radio" name="payMethod" value="'+esc(m)+'"'+(i===0?" checked":"")+'>'+
      "<span><strong>"+esc(m)+"</strong></span></label>").join("")+
    '<button class="btn" type="submit" style="width:100%">Bayar <span id="payAmount">'+rp(Math.min(dp,remaining))+"</span></button></form></section>"+
    '<aside class="card"><h3 style="margin-top:0">Ringkasan pesanan</h3>'+
    '<div class="summary-row"><span>Acara</span><span>'+esc(o.eventName)+"</span></div>"+
    '<div class="summary-row"><span>Tanggal</span><span>'+fmtDate(o.date)+"</span></div>"+
    '<div class="summary-row"><span>Total</span><span>'+rp(o.total)+"</span></div>"+
    '<div class="summary-row"><span>Sudah dibayar</span><span>'+rp(o.paid)+"</span></div>"+
    '<div class="summary-row total"><span>Sisa</span><span>'+rp(remaining)+"</span></div>"+
    '<div class="notice">Ini pembayaran demo: status tercatat di localStorage browser ini, <strong>belum</strong> memotong saldo / terhubung payment gateway asli.</div>'+
    "</aside></div>";
}
function refreshPayAmount(){
  const o=orderById(viewParam); if(!o) return;
  const type=document.querySelector('input[name="payType"]:checked').value;
  const remaining=o.total-o.paid;
  const amount=type==="Lunas"?remaining:Math.min(Math.round(o.total*0.3),remaining);
  $("payAmount").textContent=rp(amount);
}
function submitPayment(ev){
  ev.preventDefault();
  const o=orderById(viewParam); if(!o) return;
  const type=document.querySelector('input[name="payType"]:checked').value;
  const method=document.querySelector('input[name="payMethod"]:checked').value;
  const remaining=o.total-o.paid;
  const amount=type==="Lunas"?remaining:Math.min(Math.round(o.total*0.3),remaining);
  o.paid+=amount; o.payType=o.paid>=o.total?"Lunas":type; o.payMethod=method;
  if(o.status<2) o.status=2;
  persist();
  toast("Pembayaran "+rp(amount)+" via "+method+" tercatat. Pesanan terkonfirmasi!");
  go("tracking",o.id);
}

/* ---------------- Tracking & customer ---------------- */
function orderCard(o, actions){
  const addonNames=o.addons.map(id=>{const a=addonById(id);return a?a.name:id;}).join(", ")||"-";
  return '<article class="order-card"><div class="order-top"><div>'+
    '<div class="order-code">'+esc(o.code)+"</div>"+
    '<strong>'+esc(o.stageName)+'</strong> <span class="muted">· '+esc(o.eventName)+"</span></div>"+
    statusBadge(o)+"</div>"+
    '<div class="kv">'+
    "<div><b>Tanggal</b>"+fmtDate(o.date)+" · "+esc(o.time)+" WIB</div>"+
    "<div><b>Customer</b>"+esc(o.customerName)+"</div>"+
    "<div><b>Vendor</b>"+esc(o.vendor)+"</div>"+
    "<div><b>Tamu</b>"+Number(o.guests).toLocaleString("id-ID")+" orang · "+o.days+" hari</div>"+
    "<div><b>Add-on</b>"+esc(addonNames)+"</div>"+
    "<div><b>Total / dibayar</b>"+rp(o.total)+" / "+rp(o.paid)+(o.payMethod?" ("+esc(o.payMethod)+")":"")+"</div>"+
    "</div>"+(actions||"")+"</article>";
}
function trackingSteps(o){
  return '<ol class="steps">'+TRACK_STEPS.map((label,i)=>{
    const cls=i<o.status?"done":i===o.status?(o.status>=5?"done":"now"):"";
    const mark=i<o.status||o.status>=5?"✓":String(i+1);
    const desc=["Pesanan masuk ke sistem Panggungku.","Menunggu DP/lunas dari customer.",
      "Pembayaran tercatat, tanggal terkunci.","Vendor menyiapkan panggung & add-on.",
      "Hari acara, panggung digunakan.","Acara selesai. Terima kasih!"][i];
    return '<li class="'+cls+'"><span class="step-dot">'+mark+'</span><span class="step-body"><strong>'+
      esc(label)+'</strong><span class="muted small">'+desc+"</span></span></li>";
  }).join("")+"</ol>";
}
function viewTracking(){
  const u=me();
  if(!u) return '<div class="card empty"><span class="big">🔐</span>Masuk dulu untuk melihat tracking pesanan.<div class="btn-row" style="justify-content:center"><button class="btn" onclick="go(\'auth\')">Login</button></div></div>';
  let list=orders;
  if(u.role==="customer") list=orders.filter(o=>o.customerEmail===u.email);
  if(u.role==="vendor") list=orders.filter(o=>o.vendor===(u.vendorName||u.name));
  if(viewParam){ const one=orderById(viewParam); if(one) list=[one,...list.filter(o=>o.id!==one.id)]; }
  if(!list.length) return '<h2 class="page-title">Tracking Pesanan</h2><div class="card empty"><span class="big">🧾</span>Belum ada pesanan.<div class="btn-row" style="justify-content:center"><button class="btn" onclick="go(\'search\')">Cari panggung</button></div></div>';
  return '<h2 class="page-title">Tracking Pesanan</h2><p class="muted">Pantau 6 tahapan pesananmu di sini.</p>'+
    list.map(o=>orderCard(o,
      '<div class="btn-row">'+
      (o.total-o.paid>0 && u.role==="customer" ? '<button class="btn small" onclick="go(\'payment\',\''+o.id+'\')">Bayar / lunasi</button>' : "")+
      '<button class="btn secondary small" onclick="toggleSteps(\''+o.id+'\')">Lihat tahapan</button></div>'+
      '<div id="steps-'+o.id+'" style="display:'+(viewParam===o.id?"block":"none")+'">'+trackingSteps(o)+"</div>"
    )).join("");
}
function toggleSteps(id){ const el=$("steps-"+id); if(el) el.style.display=el.style.display==="none"?"block":"none"; }
function viewCustomer(){
  const u=me();
  if(!u||u.role!=="customer") return '<div class="card empty"><span class="big">🔐</span>Dashboard ini khusus customer.<div class="btn-row" style="justify-content:center"><button class="btn" onclick="go(\'auth\')">Login</button></div></div>';
  const mine=orders.filter(o=>o.customerEmail===u.email);
  const active=mine.filter(o=>o.status<5), spent=mine.reduce((a,o)=>a+o.paid,0);
  const upcoming=active.slice().sort((a,b)=>a.date.localeCompare(b.date))[0];
  return '<h2 class="page-title">Halo, '+esc(u.name)+'! 👋</h2><p class="muted">Ini ringkasan pesanan panggungmu.</p>'+
    '<div class="stats">'+
    '<div class="stat-card"><div class="num">'+mine.length+'</div><div class="lbl">Total pesanan</div></div>'+
    '<div class="stat-card"><div class="num">'+active.length+'</div><div class="lbl">Pesanan aktif</div></div>'+
    '<div class="stat-card"><div class="num">'+rp(spent)+'</div><div class="lbl">Sudah dibayar (demo)</div></div>'+
    '<div class="stat-card"><div class="num">'+(upcoming?fmtDate(upcoming.date):"-")+'</div><div class="lbl">Acara terdekat</div></div></div>'+
    '<div class="btn-row" style="margin:0 0 18px"><button class="btn" onclick="go(\'search\')">🔎 Cari panggung</button>'+
    '<button class="btn secondary" onclick="go(\'tracking\')">🧾 Tracking pesanan</button></div>'+
    "<h3>Pesanan terakhir</h3>"+
    (mine.length?mine.slice(0,3).map(o=>orderCard(o,'<div class="btn-row"><button class="btn secondary small" onclick="go(\'tracking\',\''+o.id+'\')">Tracking</button>'+
      (o.total-o.paid>0?'<button class="btn small" onclick="go(\'payment\',\''+o.id+'\')">Bayar / lunasi</button>':"")+"</div>")).join("")
      :'<div class="card empty"><span class="big">🎭</span>Belum ada pesanan. Yuk cari panggung pertamamu!</div>');
}

/* ---------------- Vendor & admin ---------------- */
function advanceOrder(id){
  const o=orderById(id); if(!o) return;
  if(o.status<5){ o.status++; persist(); toast("Status "+o.code+": "+TRACK_STEPS[o.status]); render(); }
}
function vendorOrders(u){ return orders.filter(o=>o.vendor===(u.vendorName||u.name)); }
function vendorStages(u){ return stages.filter(s=>s.vendor===(u.vendorName||u.name)); }
function viewVendor(){
  const u=me();
  if(!u||u.role!=="vendor") return '<div class="card empty"><span class="big">🔐</span>Dashboard ini khusus vendor.<div class="btn-row" style="justify-content:center"><button class="btn" onclick="go(\'auth\')">Login</button></div></div>';
  const myStages=vendorStages(u), myOrders=vendorOrders(u);
  const revenue=myOrders.reduce((a,o)=>a+o.paid,0);
  return '<h2 class="page-title">Dashboard Vendor</h2><p class="muted">'+esc(u.vendorName||u.name)+"</p>"+
    '<div class="stats">'+
    '<div class="stat-card"><div class="num">'+myStages.length+'</div><div class="lbl">Panggung saya</div></div>'+
    '<div class="stat-card"><div class="num">'+myOrders.length+'</div><div class="lbl">Pesanan masuk</div></div>'+
    '<div class="stat-card"><div class="num">'+myOrders.filter(o=>o.status<5).length+'</div><div class="lbl">Pesanan aktif</div></div>'+
    '<div class="stat-card"><div class="num">'+rp(revenue)+'</div><div class="lbl">Pembayaran tercatat</div></div></div>'+
    '<div class="btn-row" style="margin:0 0 18px"><button class="btn" onclick="go(\'manage\')">🏗️ Kelola panggung</button>'+
    '<button class="btn secondary" onclick="go(\'schedule\')">🗓️ Kalender jadwal</button></div>'+
    "<h3>Pesanan masuk</h3>"+
    (myOrders.length?myOrders.map(o=>orderCard(o,
      o.status<5?'<div class="btn-row"><button class="btn small" onclick="advanceOrder(\''+o.id+'\')">Lanjut ke: '+esc(TRACK_STEPS[o.status+1])+"</button></div>":"")).join("")
      :'<div class="card empty"><span class="big">🧾</span>Belum ada pesanan masuk.</div>');
}
function approveStage(id){
  const s=stageById(id); if(!s) return;
  s.status="active"; persist(); toast(s.name+" disetujui dan kini tampil di katalog."); render();
}
function viewAdmin(){
  const u=me();
  if(!u||u.role!=="admin") return '<div class="card empty"><span class="big">🔐</span>Dashboard ini khusus admin.<div class="btn-row" style="justify-content:center"><button class="btn" onclick="go(\'auth\')">Login</button></div></div>';
  const pending=stages.filter(s=>s.status==="pending");
  const revenue=orders.reduce((a,o)=>a+o.paid,0);
  return '<h2 class="page-title">Dashboard Admin</h2><p class="muted">Pantau katalog, pengguna, dan pesanan Panggungku.</p>'+
    '<div class="stats">'+
    '<div class="stat-card"><div class="num">'+stages.length+'</div><div class="lbl">Total panggung</div></div>'+
    '<div class="stat-card"><div class="num">'+pending.length+'</div><div class="lbl">Menunggu persetujuan</div></div>'+
    '<div class="stat-card"><div class="num">'+orders.length+'</div><div class="lbl">Total pesanan</div></div>'+
    '<div class="stat-card"><div class="num">'+users.length+'</div><div class="lbl">Pengguna terdaftar</div></div>'+
    '<div class="stat-card"><div class="num">'+rp(revenue)+'</div><div class="lbl">Pembayaran tercatat</div></div></div>'+
    '<div class="btn-row" style="margin:0 0 18px"><button class="btn" onclick="go(\'manage\')">🏗️ Kelola panggung</button>'+
    '<button class="btn secondary" onclick="go(\'schedule\')">🗓️ Kalender jadwal</button></div>'+
    "<h3>Panggung menunggu persetujuan</h3>"+
    (pending.length?pending.map(s=>'<article class="order-card"><div class="order-top"><div><strong>'+esc(s.name)+
      '</strong><div class="meta">'+esc(s.category)+" · "+esc(s.city)+" · vendor "+esc(s.vendor)+" · "+rp(s.price)+"/hari</div></div>"+
      stageStatusBadge(s)+'</div><div class="btn-row"><button class="btn small" onclick="approveStage(\''+s.id+'\')">✓ Setujui & tampilkan</button></div></article>').join("")
      :'<div class="card empty">Tidak ada panggung yang menunggu persetujuan.</div>')+
    '<section class="section"><h3>Pengguna</h3><div class="table-wrap"><table><thead><tr><th>Nama</th><th>Email</th><th>Peran</th></tr></thead><tbody>'+
    users.map(x=>"<tr><td>"+esc(x.name)+"</td><td>"+esc(x.email)+'</td><td><span class="badge">'+roleLabel(x.role)+"</span></td></tr>").join("")+
    "</tbody></table></div></section>"+
    '<section class="section"><h3>Pesanan terbaru</h3>'+
    (orders.length?orders.slice(0,5).map(o=>orderCard(o,
      o.status<5?'<div class="btn-row"><button class="btn secondary small" onclick="advanceOrder(\''+o.id+'\')">Lanjut ke: '+esc(TRACK_STEPS[o.status+1])+"</button></div>":"")).join("")
      :'<div class="card empty">Belum ada pesanan.</div>')+"</section>";
}

/* ---------------- Manage stages ---------------- */
function editStage(id){ editingStageId=id; render(); window.scrollTo({top:0,behavior:"smooth"}); }
function cancelEditStage(){ editingStageId=null; render(); }
function toggleStage(id){
  const s=stageById(id); if(!s) return;
  s.status=s.status==="active"?"inactive":"active"; persist();
  toast(s.name+" sekarang "+(s.status==="active"?"aktif":"nonaktif")+"."); render();
}
function deleteStage(id){
  const s=stageById(id); if(!s) return;
  if(!confirm("Hapus panggung \""+s.name+"\"? Tindakan ini tidak bisa dibatalkan.")) return;
  stages=stages.filter(x=>x.id!==id); persist(); toast(s.name+" dihapus."); render();
}
function saveStage(ev){
  ev.preventDefault();
  const u=me();
  const data={ name:$("stName").value.trim(), category:$("stCategory").value, city:$("stCity").value.trim(),
    price:Number($("stPrice").value||0), capacity:Number($("stCapacity").value||0),
    desc:$("stDesc").value.trim(),
    facilities:$("stFacilities").value.split(",").map(x=>x.trim()).filter(Boolean) };
  if(editingStageId){
    Object.assign(stageById(editingStageId),data);
    toast("Panggung diperbarui."); editingStageId=null;
  }else{
    stages.unshift(Object.assign({ id:"stg-"+Date.now(), vendor:u.role==="vendor"?(u.vendorName||u.name):"Admin Panggungku",
      icon:"🎭", gradient:"linear-gradient(135deg,#7c2d12,#f59e0b)", rating:5.0,
      status:u.role==="admin"?"active":"pending", blockedDates:[] },data));
    toast(u.role==="admin"?"Panggung ditambahkan dan aktif.":"Panggung ditambahkan, menunggu persetujuan admin.");
  }
  persist(); render();
}
function viewManage(){
  const u=me();
  if(!u||(u.role!=="vendor"&&u.role!=="admin")) return '<div class="card empty"><span class="big">🔐</span>Halaman ini khusus vendor/admin.<div class="btn-row" style="justify-content:center"><button class="btn" onclick="go(\'auth\')">Login</button></div></div>';
  const list=u.role==="admin"?stages:vendorStages(u);
  const ed=editingStageId?stageById(editingStageId):null;
  const cats=["Pernikahan","Konser","Festival","Portable","Seminar","Wisuda","Akustik"];
  return '<h2 class="page-title">Kelola Panggung</h2><p class="muted">'+
    (u.role==="admin"?"Admin dapat mengelola semua panggung.":"Panggung baru dari vendor menunggu persetujuan admin sebelum tampil di katalog.")+"</p>"+
    '<section class="card" style="margin-bottom:18px"><h3 style="margin-top:0">'+(ed?"Ubah panggung":"Tambah panggung")+"</h3>"+
    '<form onsubmit="saveStage(event)"><div class="form-grid">'+
    '<label class="field"><span>Nama panggung</span><input type="text" id="stName" required value="'+esc(ed?ed.name:"")+'" placeholder="Nama panggung"></label>'+
    '<label class="field"><span>Kategori</span><select id="stCategory">'+cats.map(c=>'<option'+(ed&&ed.category===c?" selected":"")+">"+c+"</option>").join("")+"</select></label>"+
    '<label class="field"><span>Kota</span><input type="text" id="stCity" required value="'+esc(ed?ed.city:"")+'" placeholder="Contoh: Yogyakarta"></label>'+
    '<label class="field"><span>Harga / hari (Rp)</span><input type="number" id="stPrice" required min="100000" step="50000" value="'+(ed?ed.price:2000000)+'"></label>'+
    '<label class="field"><span>Kapasitas (orang)</span><input type="number" id="stCapacity" required min="10" step="10" value="'+(ed?ed.capacity:200)+'"></label>'+
    '<label class="field"><span>Fasilitas (pisahkan koma)</span><input type="text" id="stFacilities" value="'+esc(ed?ed.facilities.join(", "):"")+'" placeholder="Sound, lighting, karpet"></label></div>'+
    '<label class="field"><span>Deskripsi</span><textarea id="stDesc" placeholder="Ceritakan panggung ini…">'+esc(ed?ed.desc:"")+"</textarea></label>"+
    '<div class="btn-row"><button class="btn" type="submit">'+(ed?"Simpan perubahan":"Tambah panggung")+"</button>"+
    (ed?'<button class="btn secondary" type="button" onclick="cancelEditStage()">Batal</button>':"")+"</div></form></section>"+
    (list.length?list.map(s=>'<article class="order-card"><div class="order-top"><div><strong>'+esc(s.icon+" "+s.name)+
      '</strong><div class="meta">'+esc(s.category)+" · "+esc(s.city)+" · maks. "+s.capacity.toLocaleString("id-ID")+
      " orang · "+rp(s.price)+"/hari · vendor "+esc(s.vendor)+"</div></div>"+stageStatusBadge(s)+"</div>"+
      '<div class="btn-row"><button class="btn secondary small" onclick="editStage(\''+s.id+'\')">✏️ Ubah</button>'+
      (s.status==="pending"&&u.role==="admin"?'<button class="btn small" onclick="approveStage(\''+s.id+'\')">✓ Setujui</button>':"")+
      (s.status!=="pending"?'<button class="btn secondary small" onclick="toggleStage(\''+s.id+'\')">'+(s.status==="active"?"Nonaktifkan":"Aktifkan")+"</button>":"")+
      '<button class="btn danger small" onclick="deleteStage(\''+s.id+'\')">🗑️ Hapus</button></div></article>').join("")
      :'<div class="card empty"><span class="big">🏗️</span>Belum ada panggung. Tambahkan lewat form di atas.</div>');
}

/* ---------------- Schedule calendar ---------------- */
function shiftScheduleMonth(n){ scheduleMonthOffset=Math.max(0,scheduleMonthOffset+n); render(); }
function toggleBlockDate(){
  const stage=stageById($("blockStage").value), date=$("blockDate").value;
  if(!stage||!date){ toast("Pilih panggung dan tanggal dulu ya."); return; }
  stage.blockedDates=stage.blockedDates||[];
  if(bookedDates(stage.id).includes(date)){ toast("Tanggal itu sudah terpesan, tidak perlu diblokir."); return; }
  if(stage.blockedDates.includes(date)){
    stage.blockedDates=stage.blockedDates.filter(d=>d!==date);
    toast("Blokir "+fmtDate(date)+" dibuka kembali.");
  }else{
    stage.blockedDates.push(date);
    toast(fmtDate(date)+" diblokir untuk "+stage.name+".");
  }
  persist(); render();
}
function viewSchedule(){
  const u=me();
  if(!u||(u.role!=="vendor"&&u.role!=="admin")) return '<div class="card empty"><span class="big">🔐</span>Halaman ini khusus vendor/admin.<div class="btn-row" style="justify-content:center"><button class="btn" onclick="go(\'auth\')">Login</button></div></div>';
  const myStages=u.role==="admin"?stages:vendorStages(u);
  const myOrders=u.role==="admin"?orders:vendorOrders(u);
  const base=new Date(); base.setDate(1); base.setMonth(base.getMonth()+scheduleMonthOffset);
  const year=base.getFullYear(), month=base.getMonth();
  const firstDow=(new Date(year,month,1).getDay()+6)%7;
  const days=new Date(year,month+1,0).getDate();
  let cells=["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map(d=>'<div class="cal-dow">'+d+"</div>").join("");
  for(let i=0;i<firstDow;i++) cells+='<div class="cal-day empty"></div>';
  for(let d=1;d<=days;d++){
    const iso=year+"-"+String(month+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
    const dayOrders=myOrders.filter(o=>o.date===iso&&o.status<5);
    const blocked=myStages.some(s=>(s.blockedDates||[]).includes(iso));
    let cls="cal-day", label="";
    if(iso<todayIso()) cls+=" past";
    if(dayOrders.length){ cls+=" booked"; label="<small>"+dayOrders.length+" pesanan</small>"; }
    else if(blocked){ cls+=" blocked"; label="<small>Diblokir</small>"; }
    cells+='<div class="'+cls+'">'+d+label+"</div>";
  }
  const monthOrders=myOrders.filter(o=>o.date.startsWith(year+"-"+String(month+1).padStart(2,"0")));
  return '<h2 class="page-title">Kalender Jadwal</h2><p class="muted">Lihat pesanan dan tanggal terblokir'+
    (u.role==="vendor"?" untuk panggungmu.":" untuk semua panggung.")+"</p>"+
    '<div class="grid-2"><section class="card">'+
    '<div class="cal-head"><button class="btn secondary small" onclick="shiftScheduleMonth(-1)">‹</button><strong>'+
    base.toLocaleDateString("id-ID",{month:"long",year:"numeric"})+
    '</strong><button class="btn secondary small" onclick="shiftScheduleMonth(1)">›</button></div>'+
    '<div class="calendar">'+cells+"</div>"+
    '<div class="legend"><span><i style="background:#fee2e2"></i>Ada pesanan</span><span><i style="background:#e5e7eb"></i>Diblokir vendor</span></div>'+
    (u.role==="vendor"
      ? '<hr style="border:none;border-top:1px solid var(--line);margin:18px 0"><h3>Blokir / buka tanggal</h3>'+
        '<label class="field"><span>Panggung</span><select id="blockStage">'+
        myStages.map(s=>'<option value="'+s.id+'">'+esc(s.name)+"</option>").join("")+"</select></label>"+
        '<label class="field"><span>Tanggal</span><input type="date" id="blockDate" min="'+todayIso()+'"></label>'+
        '<button class="btn" onclick="toggleBlockDate()">Blokir / buka tanggal ini</button>'+
        '<p class="muted small">Tanggal terblokir tidak bisa dipesan customer. Ketuk lagi tanggal yang sama untuk membukanya.</p>'
      : '<div class="notice info">Admin melihat jadwal semua vendor. Pemblokiran tanggal dilakukan oleh vendor pemilik panggung.</div>')+
    '</section><section><h3 style="margin-top:0">Pesanan bulan ini</h3>'+
    (monthOrders.length?monthOrders.map(o=>orderCard(o,"")).join("")
      :'<div class="card empty"><span class="big">🗓️</span>Tidak ada pesanan bulan ini.</div>')+
    "</section></div>";
}

/* ---------------- System flow ---------------- */
function viewFlow(){
  const col=(icon,title,steps)=>'<section class="card flow-card"><h3 style="margin-top:0">'+icon+" "+title+"</h3><ol>"+
    steps.map(s=>"<li>"+s+"</li>").join("")+"</ol></section>";
  return '<h2 class="page-title">Alur Sistem Panggungku</h2>'+
    '<p class="muted">Tiga peran, satu alur yang saling terhubung.</p><div class="flow-grid">'+
    col("👤","Customer",[
      "<strong>Register/Login</strong> sebagai customer (atau pakai akun demo).",
      "<strong>Cari & filter</strong> panggung berdasarkan kata kunci, kategori, kota, harga, dan kapasitas.",
      "<strong>Buka detail</strong> dan cek kalender ketersediaan, lalu pilih tanggal kosong.",
      "<strong>Isi form pemesanan</strong>: nama acara, tanggal, jam, durasi, tamu, dan add-on.",
      "<strong>Bayar DP 30% atau lunas</strong> via QRIS, e-wallet, VA, kartu, atau transfer (tercatat di sistem demo).",
      "<strong>Tracking pesanan</strong> 6 tahap sampai acara selesai."])+
    col("🏗️","Vendor",[
      "<strong>Register/Login</strong> sebagai vendor.",
      "<strong>Tambah panggung</strong> di Kelola Panggung; status awal menunggu persetujuan admin.",
      "<strong>Atur kalender</strong>: blokir tanggal yang tidak bisa disewa.",
      "<strong>Terima pesanan</strong> customer yang sudah membayar DP/lunas.",
      "<strong>Majukan status</strong> pesanan: persiapan vendor → acara berlangsung → selesai."])+
    col("🛡️","Admin",[
      "<strong>Login</strong> sebagai admin.",
      "<strong>Setujui panggung baru</strong> dari vendor agar tampil di katalog.",
      "<strong>Kelola semua panggung</strong>: ubah, aktifkan/nonaktifkan, hapus.",
      "<strong>Pantau dashboard</strong>: statistik, daftar pengguna, pesanan, dan pembayaran tercatat.",
      "<strong>Lihat kalender jadwal</strong> seluruh vendor."])+
    '</div><div class="notice" style="margin-top:18px"><strong>Catatan versi statis:</strong> akun, katalog, pesanan, dan pembayaran tersimpan di <strong>localStorage browser masing-masing</strong>. '+
    "Data antar-perangkat belum tersinkron dan pembayaran belum terhubung ke payment gateway asli; untuk versi produksi perlu backend + database + payment gateway.</div>";
}

render();
