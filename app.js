/* Barangay Villamor Connect — UI/UX app (offline-first, ISO 9241) */
(() => {
'use strict';

const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const LS = {
  get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},
  set:(k,v)=>localStorage.setItem(k,JSON.stringify(v))
};
const live = (msg) => { const el=$('#srLive'); if(el){el.textContent=''; setTimeout(()=>el.textContent=msg,50);} };
const toast = (msg, type='success') => {
  const wrap=$('#toastWrap');
  const id='t'+Date.now();
  const icons={success:'check-circle-fill',danger:'exclamation-triangle-fill',info:'info-circle-fill'};
  const colors={success:'#15803d',danger:'#b91c1c',info:'#0e7490'};
  wrap.insertAdjacentHTML('beforeend', `
    <div id="${id}" class="toast show" role="alert" aria-live="assertive">
      <div class="toast-body d-flex align-items-center gap-2">
        <i class="bi bi-${icons[type]}" style="color:${colors[type]};font-size:1.2rem"></i>
        <span class="flex-grow-1">${msg}</span>
        <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    </div>`);
  const el=$('#'+id);
  setTimeout(()=>{el?.classList.remove('show');setTimeout(()=>el?.remove(),300)},4000);
  live(msg);
};
const refCode = () => 'BV-' + Math.random().toString(36).slice(2,7).toUpperCase() + '-' + Date.now().toString().slice(-4);
const fmtDate = (d) => new Date(d).toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'});
const timeAgo = (d) => {
  const s = (Date.now()-new Date(d).getTime())/1000;
  if(s<60) return 'just now';
  if(s<3600) return Math.floor(s/60)+'m ago';
  if(s<86400) return Math.floor(s/3600)+'h ago';
  return Math.floor(s/86400)+'d ago';
};

/* ===== DATA ===== */
const ALERTS = [
  {id:1,cat:'typhoon',sev:'high',title:'Typhoon Signal #2 — Quirino',desc:'Expected landfall within 24 hours. Secure homes; prepare go-bags.',time:Date.now()-3600e3,icon:'cloud-rain-heavy'},
  {id:2,cat:'flood',sev:'med',title:'Flood Watch — Cagayan River basin',desc:'Rising water levels reported. Low-lying areas on alert.',time:Date.now()-7200e3,icon:'water'},
  {id:3,cat:'health',sev:'low',title:'Free Anti-Rabies Vaccination',desc:'Brgy. Health Center · Saturday, 8AM–12NN.',time:Date.now()-86400e3,icon:'bandaid'},
  {id:4,cat:'power',sev:'med',title:'Scheduled Power Interruption',desc:'QUIRELCO maintenance: Tuesday 9AM–3PM.',time:Date.now()-2*86400e3,icon:'lightning-charge'},
  {id:5,cat:'fire',sev:'low',title:'Fire Prevention Drill',desc:'BFP-led drill at Brgy. Hall, Friday 2PM.',time:Date.now()-3*86400e3,icon:'fire'},
  {id:6,cat:'quake',sev:'low',title:'Earthquake Preparedness Seminar',desc:'PHIVOLCS guest speaker · Multi-purpose hall.',time:Date.now()-4*86400e3,icon:'activity'}
];

const SERVICES = [
  {id:'clearance',title:'Barangay Clearance',desc:'For employment, ID, or general purposes.',icon:'file-earmark-check',fee:'₱50'},
  {id:'residency',title:'Certificate of Residency',desc:'Proof you reside in Brgy. Villamor.',icon:'house-check',fee:'₱30'},
  {id:'indigency',title:'Certificate of Indigency',desc:'For medical, legal, or scholarship aid.',icon:'person-heart',fee:'Free'},
  {id:'business',title:'Business Permit Endorsement',desc:'Required for new local businesses.',icon:'briefcase',fee:'₱100'},
  {id:'good',title:'Good Moral Certificate',desc:'For school or work requirements.',icon:'patch-check',fee:'₱40'},
  {id:'firsttime',title:'First-Time Job Seeker',desc:'RA 11261 — fee waiver certificate.',icon:'person-workspace',fee:'Free'},
  {id:'building',title:'Barangay Building Permit',desc:'For minor home construction/repair.',icon:'building-gear',fee:'₱75'},
  {id:'travel',title:'Travel Pass / Endorsement',desc:'For minors or special requests.',icon:'airplane',fee:'₱30'}
];

const HOTLINES = [
  {n:'Brgy. Villamor Hall',num:'(078) 692-0000',cls:''},
  {n:'PNP Cabarroguis',num:'117',cls:'danger'},
  {n:'Bureau of Fire',num:'160',cls:'warn'},
  {n:'MDRRMC Cabarroguis',num:'(078) 692-5555',cls:'info'},
  {n:'Quirino Provincial Hospital',num:'(078) 692-1234',cls:'danger'},
  {n:'Red Cross Quirino',num:'143',cls:'danger'},
  {n:'QUIRELCO (Power)',num:'(078) 692-7777',cls:'warn'},
  {n:'Water District',num:'(078) 692-8888',cls:'info'},
  {n:'NDRRMC',num:'911',cls:'danger'},
  {n:'DSWD Hotline',num:'8888',cls:''},
  {n:'PCG / Coast Guard',num:'(02) 8527-8481',cls:'info'},
  {n:'PHIVOLCS',num:'(02) 8426-1468',cls:''}
];

const OFFICIALS = [
  {n:'Hon. Greggy John S. Dela Peña',r:'Punong Barangay'},
  {n:'Hon. Maria L. Santos',r:'Brgy. Kagawad — Peace & Order'},
  {n:'Hon. Pedro R. Cruz',r:'Brgy. Kagawad — Health'},
  {n:'Hon. Ana B. Torres',r:'Brgy. Kagawad — Education'},
  {n:'Hon. Jose M. Reyes',r:'Brgy. Kagawad — Infrastructure'},
  {n:'Hon. Liza P. Mendoza',r:'Brgy. Kagawad — Livelihood'},
  {n:'Hon. Ramon Q. Aquino',r:'Brgy. Kagawad — Environment'},
  {n:'Hon. Carla S. Villanueva',r:'Brgy. Kagawad — Youth & Sports'},
  {n:'Mark D. Bautista',r:'SK Chairperson'},
  {n:'Elena F. Garcia',r:'Brgy. Secretary'},
  {n:'Roberto L. Domingo',r:'Brgy. Treasurer'}
];

const EVAC = [
  {n:'Villamor Elementary School',cap:'350 persons',addr:'Sitio Centro, Villamor'},
  {n:'Brgy. Multi-Purpose Hall',cap:'180 persons',addr:'Beside Brgy. Hall'},
  {n:'Villamor Covered Court',cap:'420 persons',addr:'Purok 2'},
  {n:'St. Joseph Parish Hall',cap:'150 persons',addr:'Purok 4'}
];

const EVENTS = [
  {d:'2026-05-20',t:'Brgy. Assembly Meeting',p:'Multi-Purpose Hall · 6:00 PM'},
  {d:'2026-05-25',t:'Free Medical Mission',p:'Health Center · 8:00 AM – 4:00 PM'},
  {d:'2026-06-05',t:'Clean-Up Drive',p:'Riverside · 6:00 AM'},
  {d:'2026-06-12',t:'Independence Day Program',p:'Covered Court · 7:00 AM'},
  {d:'2026-06-18',t:'Brgy. Fiesta — Day 1',p:'Whole Barangay'},
  {d:'2026-07-02',t:'Tree Planting Activity',p:'Mt. Villamor Slopes'}
];

const NEWS = [
  {t:'New Brgy. Health Equipment Arrives',d:'2026-05-08',b:'BP monitors and a nebulizer were donated by the Provincial Government.'},
  {t:'Solar Streetlights Installed in Purok 3',d:'2026-05-05',b:'12 new units now operational, improving night-time safety.'},
  {t:'Free Skills Training: Welding NC II',d:'2026-04-28',b:'TESDA scholarship slots open until May 30. Apply at the Brgy. Hall.'},
  {t:'Barangay Wins Cleanest in Cabarroguis',d:'2026-04-20',b:'Villamor takes top honors in the municipal cleanliness audit.'}
];

const JOBS = [
  {t:'Brgy. Tanod (2 slots)',tag:'Full-time',d:'Patrol duties, peace & order. Apply at Brgy. Hall.'},
  {t:'Day Care Worker',tag:'Part-time',d:'Education background preferred.'},
  {t:'Construction Helper',tag:'Project-based',d:'Public works · 2 weeks duration.'},
  {t:'Sari-Sari Store Assistant',tag:'Part-time',d:'Purok 2 · flexible hours.'},
  {t:'TESDA — Welding NC II',tag:'Training',d:'Free scholarship. Slots limited.'},
  {t:'TESDA — Dressmaking NC II',tag:'Training',d:'Free with allowance.'}
];

const MARKET = [
  {t:'Fresh Vegetables',p:'₱20–₱80',d:'Mang Tonyo · Purok 1'},
  {t:'Native Chicken',p:'₱350/kg',d:'Aling Nena · Purok 3'},
  {t:'Handwoven Baskets',p:'₱150',d:'Kasama Coop'},
  {t:'Home-baked Bread',p:'₱5–₱25',d:'Aling Rosa · Purok 2'},
  {t:'Tilapia (live)',p:'₱180/kg',d:'Mang Berto · Fishpond'},
  {t:'Carabao Milk',p:'₱120/L',d:'Sitio Bukid'}
];

const NOTIFS = [
  {icon:'broadcast',t:'Typhoon Signal #2 raised',time:Date.now()-3600e3,type:'danger'},
  {icon:'file-earmark-check',t:'Your Barangay Clearance is ready for pickup',time:Date.now()-86400e3,type:'success'},
  {icon:'calendar-event',t:'Brgy. Assembly on May 20, 6PM',time:Date.now()-2*86400e3,type:'info'},
  {icon:'heart-pulse',t:'Free Medical Mission on May 25',time:Date.now()-3*86400e3,type:'info'}
];

/* ===== ROUTING ===== */
function route(name) {
  $$('.view').forEach(v=>v.classList.toggle('active', v.dataset.view===name));
  $$('.nav-link[data-route]').forEach(a=>a.classList.toggle('active', a.dataset.route===name));
  $$('.bottom-nav a[data-route]').forEach(a=>a.classList.toggle('active', a.dataset.route===name));
  $('#main').focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'smooth'});
  closeNav();
}
document.addEventListener('click',(e)=>{
  const a = e.target.closest('[data-route]');
  if(a){ e.preventDefault(); route(a.dataset.route); history.replaceState(null,'','#'+a.dataset.route); }
});
window.addEventListener('hashchange',()=>{
  const h=location.hash.replace('#','')||'home';
  if($(`[data-view="${h}"]`)) route(h);
});

/* ===== NAV (mobile) ===== */
const sideNav = $('#sideNav'), backdrop = $('#navBackdrop');
function openNav(){sideNav.classList.add('open');backdrop.classList.add('show');$('#btnMenu').setAttribute('aria-expanded','true')}
function closeNav(){sideNav.classList.remove('open');backdrop.classList.remove('show');$('#btnMenu').setAttribute('aria-expanded','false')}
$('#btnMenu').addEventListener('click',()=>sideNav.classList.contains('open')?closeNav():openNav());
backdrop.addEventListener('click',closeNav);

/* ===== THEME ===== */
const initTheme = LS.get('theme','light');
document.documentElement.setAttribute('data-bs-theme',initTheme);
$('#btnTheme').addEventListener('click',()=>{
  const next = document.documentElement.getAttribute('data-bs-theme')==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-bs-theme',next);
  LS.set('theme',next);
  $('#btnTheme i').className = next==='dark'?'bi bi-sun':'bi bi-moon-stars';
  toast(`${next==='dark'?'Dark':'Light'} mode enabled`,'info');
});
$('#btnTheme i').className = initTheme==='dark'?'bi bi-sun':'bi bi-moon-stars';

/* ===== NETWORK ===== */
function updateNet(){
  const on = navigator.onLine;
  const pill = $('#netPill');
  pill.classList.toggle('offline',!on);
  pill.querySelector('.lbl').textContent = on?'Online':'Offline';
  if(on) flushQueues();
}
window.addEventListener('online',()=>{updateNet();toast('Back online — syncing queued items','success')});
window.addEventListener('offline',()=>{updateNet();toast('You are offline. Actions will be queued.','info')});
updateNet();

/* ===== RENDER ===== */
function alertHTML(a){
  const sevCls = a.sev==='high'?'sev-high':a.sev==='med'?'sev-med':'sev-low';
  return `<article class="alert-item ${sevCls}">
    <div class="alert-icon"><i class="bi bi-${a.icon}"></i></div>
    <div class="alert-body flex-grow-1">
      <h4>${a.title}</h4><p>${a.desc}</p>
      <div class="alert-meta">
        <span><i class="bi bi-clock"></i> ${timeAgo(a.time)}</span>
        <span><i class="bi bi-tag"></i> ${a.cat}</span>
        <span><i class="bi bi-shield"></i> ${a.sev.toUpperCase()}</span>
      </div>
    </div>
  </article>`;
}
function renderHomeAlerts(){
  $('#homeAlerts').innerHTML = ALERTS.slice(0,3).map(alertHTML).join('');
  $('#alertCount').textContent = ALERTS.filter(a=>a.sev!=='low').length;
}
function renderAlerts(filter='all'){
  const list = filter==='all'?ALERTS:ALERTS.filter(a=>a.cat===filter);
  $('#alertList').innerHTML = list.length?list.map(alertHTML).join(''):
    `<div class="card-soft text-center text-muted py-4"><i class="bi bi-inbox" style="font-size:2rem"></i><p class="mt-2 mb-0">No alerts in this category.</p></div>`;
}
function renderServices(){
  $('#serviceCards').innerHTML = SERVICES.map(s=>`
    <div class="col-12 col-sm-6 col-lg-4">
      <div class="svc-card">
        <div class="ico"><i class="bi bi-${s.icon}"></i></div>
        <h4>${s.title}</h4>
        <p>${s.desc}</p>
        <div class="d-flex align-items-center justify-content-between w-100">
          <span class="badge bg-success-subtle text-success">${s.fee}</span>
          <button class="btn btn-primary btn-sm" data-svc="${s.id}"><i class="bi bi-plus-circle"></i> Request</button>
        </div>
      </div>
    </div>`).join('');
  renderMyRequests();
}
function renderMyRequests(){
  const reqs = LS.get('reqs',[]);
  $('#myReqList').innerHTML = reqs.length?reqs.slice().reverse().map(r=>`
    <div class="alert-item sev-low">
      <div class="alert-icon"><i class="bi bi-file-earmark-check"></i></div>
      <div class="alert-body flex-grow-1">
        <h4>${r.title}</h4>
        <p>Reference: <b>${r.ref}</b> · Status: <span class="text-success">${r.status}</span></p>
        <div class="alert-meta"><span><i class="bi bi-clock"></i> ${timeAgo(r.time)}</span><span><i class="bi bi-cash"></i> ${r.fee}</span></div>
      </div>
    </div>`).join(''):
    `<p class="text-muted m-0">No requests yet. Tap “Request” on any service above.</p>`;
}
function renderHotlines(){
  $('#dirList').innerHTML = HOTLINES.map(h=>`
    <a class="hotline ${h.cls}" href="tel:${h.num.replace(/[^0-9+]/g,'')}">
      <div class="ico"><i class="bi bi-telephone-fill"></i></div>
      <div><b>${h.n}</b><small>Tap to call</small><div class="num">${h.num}</div></div>
    </a>`).join('');
}
function renderOfficials(){
  $('#officialsGrid').innerHTML = OFFICIALS.map(o=>{
    const init = o.n.split(' ').filter(x=>!/^Hon\.?$/i.test(x)).slice(0,2).map(x=>x[0]).join('');
    return `<div class="col-6 col-md-4 col-lg-3"><div class="official"><div class="av">${init}</div><h4>${o.n}</h4><small>${o.r}</small></div></div>`;
  }).join('');
}
function renderEvac(){
  $('#evacGrid').innerHTML = EVAC.map(e=>`
    <div class="col-12 col-md-6 col-lg-4"><div class="evac-card">
      <span class="cap"><i class="bi bi-people-fill"></i> ${e.cap}</span>
      <h4>${e.n}</h4><p><i class="bi bi-geo-alt"></i> ${e.addr}</p>
      <a class="btn btn-outline-primary btn-sm" href="https://maps.google.com/?q=${encodeURIComponent(e.n+' Villamor Cabarroguis Quirino')}" target="_blank" rel="noopener"><i class="bi bi-map"></i> Open in Maps</a>
    </div></div>`).join('');
}
function renderEvents(){
  $('#eventsList').innerHTML = EVENTS.map(e=>{
    const d=new Date(e.d);
    return `<div class="event-item">
      <div class="event-date"><b>${d.getDate()}</b><small>${d.toLocaleDateString('en',{month:'short'})}</small></div>
      <div class="event-body flex-grow-1"><h4>${e.t}</h4><p>${e.p}</p></div>
    </div>`;
  }).join('');
}
function renderNews(){
  const html = NEWS.map(n=>`<div class="news-item"><h4>${n.t}</h4><p>${n.b}</p><small><i class="bi bi-calendar3"></i> ${fmtDate(n.d)}</small></div>`).join('');
  $('#newsList').innerHTML = html;
  $('#homeNews').innerHTML = NEWS.slice(0,3).map(n=>`<div class="news-item"><h4>${n.t}</h4><small><i class="bi bi-calendar3"></i> ${fmtDate(n.d)}</small></div>`).join('');
}
function renderJobs(){
  $('#jobsList').innerHTML = JOBS.map(j=>`<div class="col-12 col-md-6 col-lg-4"><div class="job-card"><span class="tag">${j.tag}</span><h4>${j.t}</h4><p class="text-muted small mb-0">${j.d}</p></div></div>`).join('');
}
function renderMarket(){
  $('#marketGrid').innerHTML = MARKET.map(m=>`<div class="col-6 col-md-4 col-lg-3"><div class="mkt-card"><h4>${m.t}</h4><p class="price mb-1">${m.p}</p><small class="text-muted">${m.d}</small></div></div>`).join('');
}
function renderTicker(){
  const items = [
    '<i class="bi bi-megaphone-fill"></i> Brgy. Assembly on May 20, 6 PM',
    '<i class="bi bi-cloud-rain"></i> Typhoon Signal #2 — prepare go-bags',
    '<i class="bi bi-heart-pulse"></i> Free Medical Mission on May 25',
    '<i class="bi bi-trophy"></i> Villamor wins Cleanest Brgy. award',
    '<i class="bi bi-calendar-event"></i> Brgy. Fiesta begins June 18'
  ];
  $('#tickerTrack').innerHTML = (items.concat(items)).map(i=>`<span>${i}</span>`).join('');
}
function renderNotifs(){
  $('#notifBadge').textContent = NOTIFS.length;
  $('#notifBody').innerHTML = NOTIFS.map(n=>`
    <div class="alert-item sev-${n.type==='danger'?'high':n.type==='success'?'low':'med'} mb-2">
      <div class="alert-icon"><i class="bi bi-${n.icon}"></i></div>
      <div class="alert-body"><h4 style="font-size:.9rem">${n.t}</h4>
      <div class="alert-meta"><span><i class="bi bi-clock"></i> ${timeAgo(n.time)}</span></div></div>
    </div>`).join('');
}

/* ===== ALERT FILTERS ===== */
$$('.chip').forEach(c=>c.addEventListener('click',()=>{
  $$('.chip').forEach(x=>x.classList.remove('active'));
  c.classList.add('active');
  renderAlerts(c.dataset.filter);
}));

/* ===== SERVICE REQUEST ===== */
document.addEventListener('click',(e)=>{
  const b=e.target.closest('[data-svc]'); if(!b) return;
  const svc = SERVICES.find(s=>s.id===b.dataset.svc);
  const reqs = LS.get('reqs',[]);
  reqs.push({title:svc.title, fee:svc.fee, ref:refCode(), status: navigator.onLine?'Submitted':'Queued (offline)', time:Date.now()});
  LS.set('reqs',reqs);
  renderMyRequests();
  toast(`${svc.title} request submitted ✓`,'success');
});

/* ===== REPORT FORM ===== */
const rpDesc = $('#rpDesc'); rpDesc.addEventListener('input',()=>$('#rpCount').textContent = rpDesc.value.length);
let geo=null;
$('#btnGeo').addEventListener('click',()=>{
  if(!navigator.geolocation){toast('Geolocation not supported','danger');return}
  $('#geoText').textContent='Getting location…';
  navigator.geolocation.getCurrentPosition(p=>{
    geo={lat:p.coords.latitude.toFixed(5),lng:p.coords.longitude.toFixed(5)};
    $('#geoText').innerHTML = `<i class="bi bi-geo-alt-fill text-success"></i> ${geo.lat}, ${geo.lng}`;
  },()=>{$('#geoText').textContent='Could not get location'});
});
$('#reportForm').addEventListener('submit',(e)=>{
  e.preventDefault();
  const t=$('#rpType').value.trim(), d=$('#rpDesc').value.trim();
  if(!t||!d){toast('Please fill required fields','danger');return}
  const queue = LS.get('reportQueue',[]);
  queue.push({ref:refCode(),type:t,urg:$('#rpUrg').value,desc:d,name:$('#rpName').value,phone:$('#rpPhone').value,geo,time:Date.now(),sent:navigator.onLine});
  LS.set('reportQueue',queue);
  e.target.reset(); $('#geoText').textContent='No location attached'; geo=null; $('#rpCount').textContent='0';
  toast(navigator.onLine?'Report submitted ✓':'Saved offline — will sync','success');
});

/* ===== HEALTH / BLOTTER / SUGGEST FORMS ===== */
$('#healthForm').addEventListener('submit',(e)=>{e.preventDefault();e.target.reset();toast('Appointment booked. Reference: '+refCode(),'success')});
$('#blotterForm').addEventListener('submit',(e)=>{e.preventDefault();e.target.reset();toast('Blotter request submitted confidentially','success')});
$('#sugForm').addEventListener('submit',(e)=>{e.preventDefault();e.target.reset();toast('Thank you for your suggestion!','success')});

/* ===== SOS ===== */
const sosModal = new bootstrap.Modal('#sosModal');
$('#btnSOS').addEventListener('click',()=>sosModal.show());
$('#btnSOS2').addEventListener('click',()=>sosModal.show());

/* ===== SEARCH ===== */
const searchTargets = [
  ...SERVICES.map(s=>({k:s.title+' '+s.desc,r:'services',l:s.title})),
  ...HOTLINES.map(h=>({k:h.n+' '+h.num,r:'directory',l:h.n})),
  ...OFFICIALS.map(o=>({k:o.n+' '+o.r,r:'officials',l:o.n})),
  ...ALERTS.map(a=>({k:a.title+' '+a.desc,r:'alerts',l:a.title})),
  ...EVENTS.map(e=>({k:e.t+' '+e.p,r:'calendar',l:e.t}))
];
$('#globalSearch')?.addEventListener('keydown',(e)=>{
  if(e.key==='Enter'){
    const q=e.target.value.toLowerCase().trim(); if(!q) return;
    const hit = searchTargets.find(t=>t.k.toLowerCase().includes(q));
    if(hit){ route(hit.r); toast(`Found: ${hit.l}`,'info'); } else toast('No results','danger');
  }
});
document.addEventListener('keydown',(e)=>{
  if(e.key==='/' && document.activeElement.tagName!=='INPUT' && document.activeElement.tagName!=='TEXTAREA'){
    e.preventDefault(); $('#globalSearch')?.focus();
  }
});

/* ===== WEATHER (mock) ===== */
function mockWx(){
  const conds=[{t:28,d:'Partly Cloudy'},{t:30,d:'Sunny'},{t:26,d:'Light Rain'},{t:25,d:'Cloudy'}];
  const c=conds[Math.floor(Math.random()*conds.length)];
  $('#wxTemp').textContent=c.t+'°C'; $('#wxDesc').textContent=c.d;
}

/* ===== OFFLINE QUEUE FLUSH ===== */
function flushQueues(){
  const q=LS.get('reportQueue',[]);
  let synced=0;
  q.forEach(r=>{if(!r.sent){r.sent=true;synced++}});
  LS.set('reportQueue',q);
  if(synced) toast(`${synced} queued report(s) synced ✓`,'success');
}

/* ===== INIT ===== */
renderHomeAlerts(); renderAlerts(); renderServices(); renderHotlines();
renderOfficials(); renderEvac(); renderEvents(); renderNews();
renderJobs(); renderMarket(); renderTicker(); renderNotifs(); mockWx();

const initial = location.hash.replace('#','')||'home';
if($(`[data-view="${initial}"]`)) route(initial);

})();
