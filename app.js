const API_BASE = "http://localhost:5000/api";
const POLL_INTERVAL_MS = 5000;
const ROUTE_COLORS = {
  1: "#f15ba8",
  2: "#5e9cff",
  3: "#ffad4d",
};

let stops = [];
let isLoadingStops = true;
let stopsFetchError = null;
const ROUTE_META = {
  1: { code: "ROUTE-1", via: "Hosur Cross · Unkal · Navanagar", time: 32, fare: 35, frequency: "Every 8 min", first: "06:00 AM", last: "10:00 PM", color: "#f15ba8" },
  2: { code: "ROUTE-2", via: "Hosur Cross · Unkal", time: 28, fare: 30, frequency: "Every 12 min", first: "06:15 AM", last: "09:30 PM", color: "#5e9cff" },
  3: { code: "ROUTE-3", via: "Rayapur · Navanagar", time: 30, fare: 25, frequency: "Every 15 min", first: "06:30 AM", last: "09:00 PM", color: "#ffad4d" },
};
let routes = [];
let isLoadingRoutes = true;
let routesFetchError = null;
let alerts = [];
let isLoadingAlerts = true;
let alertsFetchError = null;
let busData = [];
let isLoadingBuses = true;
let busFetchError = null;
let busPollTimer = null;
let isFetchingBuses = false;
let selectedTab="stops", zoom=1, activeRoute=0, toastTimer;
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
function showToast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600)}
function renderSide(){
 const content=$("#sideContent");
 if(selectedTab==="stops"){
  if(isLoadingStops && stops.length===0){
   content.innerHTML=`<div class="side-title">Popular stops</div><div class="empty-state">Loading stops...</div>`;
  }else if(stopsFetchError && stops.length===0){
   content.innerHTML=`<div class="side-title">Popular stops</div><div class="alert-item"><b>⚠ Unable to load stops</b>${stopsFetchError}</div>`;
  }else if(stops.length===0){
   content.innerHTML=`<div class="side-title">Popular stops</div><div class="empty-state">No stops found.</div>`;
  }else{
   content.innerHTML=`<div class="side-title">Popular stops</div><div class="stop-list">${stops.map((s,i)=>`<div class="stop-item" data-stop="${i}"><i class="stop-dot"></i><span><b>${s.name}</b><small>Stop ${String(i+1).padStart(2,"0")}</small></span></div>`).join("")}</div>`;
  }
 }
 if(selectedTab==="buses"){
  if(isLoadingBuses && busData.length===0){
   content.innerHTML=`<div class="side-title">Active simulated buses</div><div class="empty-state">Loading live buses...</div>`;
  }else if(busFetchError && busData.length===0){
   content.innerHTML=`<div class="side-title">Active simulated buses</div><div class="alert-item"><b>⚠ Unable to load buses</b>${busFetchError}</div>`;
  }else if(busData.length===0){
   content.innerHTML=`<div class="side-title">Active simulated buses</div><div class="empty-state">No active buses found.</div>`;
  }else{
   content.innerHTML=`<div class="side-title">Active simulated buses</div><div class="bus-list">${busData.map(b=>{const speedText=b.speed!=null?`${b.speed} km/h`:"-- km/h";const etaText=b.eta!=null?`${Math.round(b.eta)} min`:"-- min";return `<div class="bus-item"><span><b>▰ ${b.id}</b><small>${b.route} · ${speedText}</small></span><span class="bus-chip">${etaText}</span></div>`}).join("")}</div>`;
  }
 }
 if(selectedTab==="alerts"){
  if(isLoadingAlerts && alerts.length===0){
   content.innerHTML=`<div class="side-title">Service alerts</div><div class="empty-state">Loading alerts...</div>`;
  }else if(alertsFetchError && alerts.length===0){
   content.innerHTML=`<div class="side-title">Service alerts</div><div class="alert-item"><b>⚠ Unable to load alerts</b>${alertsFetchError}</div>`;
  }else if(alerts.length===0){
   content.innerHTML=`<div class="side-title">Service alerts</div><div class="empty-state">No active service alerts.</div>`;
  }else{
   content.innerHTML=`<div class="side-title">Service alerts</div>${alerts.map(a=>`<div class="alert-item"><b>⚠ ${a.alert_type}</b>${a.message}</div>`).join("")}`;
  }
 }
}
function projectLatLonToSvg(lat,lon){
 const minLat=15.335, maxLat=15.468, minLon=75.000, maxLon=75.145;
 const xRatio=Math.min(1,Math.max(0,(lon-minLon)/(maxLon-minLon)));
 const yRatio=Math.min(1,Math.max(0,(lat-minLat)/(maxLat-minLat)));
 return {
  x: Number((110 + xRatio * 700).toFixed(1)),
  y: Number((490 - yRatio * 400).toFixed(1))
 };
}
function renderMap(){
 const ns="http://www.w3.org/2000/svg", stopLayer=$("#stopMarkers"), busLayer=$("#busMarkers");stopLayer.innerHTML="";busLayer.innerHTML="";
 stops.forEach((s)=>{if(s.x==null || s.y==null) return;const g=document.createElementNS(ns,"g");g.setAttribute("transform",`translate(${s.x} ${s.y})`);g.innerHTML=`<circle r="9" fill="#dceaff" stroke="#4e8df8" stroke-width="3"/><circle r="3" fill="#3978f6"/><text x="13" y="-12" fill="#edf5ff" font-size="13" font-weight="600">${s.name}</text>`;g.style.cursor="pointer";g.addEventListener("click",()=>{showToast(s.name);$("#fromStop").value=s.name});stopLayer.appendChild(g)});
 busData.forEach((b)=>{
  if(b.latitude==null || b.longitude==null) return;
  const color=ROUTE_COLORS[b.routeId] || "#43d6b0";
  const {x,y}=projectLatLonToSvg(b.latitude,b.longitude);
  const label=b.id.split("-")[1] || b.id;
  const g=document.createElementNS(ns,"g");
  g.setAttribute("transform",`translate(${x} ${y})`);
  g.innerHTML=`<circle r="17" fill="${color}" opacity=".22"/><circle r="10" fill="${color}" stroke="white" stroke-width="2"/><text x="14" y="4" fill="white" font-size="11" font-weight="700">${label}</text>`;
  busLayer.appendChild(g);
 });
 $("#lastUpdated").textContent="Updated "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"});
}
function fillStops(){
 ["#fromStop","#toStop"].forEach((id)=>{
  $(id).innerHTML=stops.length
   ? stops.map(s=>`<option>${s.name}</option>`).join("")
   : `<option value="">No stops available</option>`;
 });
 if(stops.length>0){
  $("#fromStop").value=stops[0].name;
  $("#toStop").value=stops[stops.length-1].name;
 }
}
function renderRoutes(){
 if(isLoadingRoutes && routes.length===0){
  $("#routeGrid").innerHTML=`<div class="empty-state">Loading routes...</div>`;
  $("#scheduleRows").innerHTML=`<tr><td colspan="6">Loading schedules...</td></tr>`;
  return;
 }
 if(routesFetchError && routes.length===0){
  $("#routeGrid").innerHTML=`<div class="alert-item"><b>⚠ Unable to load routes</b>${routesFetchError}</div>`;
  $("#scheduleRows").innerHTML=`<tr><td colspan="6">Unable to load schedules.</td></tr>`;
  return;
 }
 if(routes.length===0){
  $("#routeGrid").innerHTML=`<div class="empty-state">No routes found.</div>`;
  $("#scheduleRows").innerHTML=`<tr><td colspan="6">No schedules available.</td></tr>`;
  return;
 }
 $("#routeGrid").innerHTML=routes.map((r,i)=>`<article class="route-card"><div class="route-top"><h3>${r.name}</h3><span class="route-code">${r.code}</span></div><p>${r.from} → ${r.to}<br/>Via ${r.via}</p><div class="route-meta"><span>◷ ${r.time} min</span><span>₹${r.fare}</span><span>${r.frequency}</span></div><button class="btn btn-primary" style="margin-top:15px;width:100%" data-route="${i}">View route</button></article>`).join("");
 $("#scheduleRows").innerHTML=routes.map(r=>`<tr><td>${r.code} · ${r.name}</td><td>${r.from}</td><td>${r.to}</td><td>${r.frequency}</td><td>${r.first}</td><td>${r.last}</td></tr>`).join("");
}
function planRoute(){const from=$("#fromStop").value,to=$("#toStop").value;if(from===to){showToast("Choose two different stops.");return}const direct=routes.find(r=>(r.from===from&&r.to===to)||(r.from===to&&r.to===from));const chosen=direct||routes[0];$("#routeResults").innerHTML=`<div class="result-card"><div><h3>${chosen.code} · ${chosen.name}</h3><p>${from} → ${to} · ${chosen.time} min estimated · ${chosen.frequency}<br/>Suggested connection based on the demo route network.</p></div><div><div class="fare">₹${chosen.fare}</div><button class="btn btn-primary" style="margin-top:8px" id="trackSuggested">Track bus</button></div></div>`;$("#trackSuggested").onclick=()=>{activeRoute=routes.indexOf(chosen);showToast("Showing "+chosen.code+" in live tracking.");location.hash="#live"}}
function openAuth(mode="login"){setAuthMode(mode);$("#authModal").classList.add("show");$("#authModal").setAttribute("aria-hidden","false")}
function setAuthMode(mode){$$("[data-auth]").forEach(b=>b.classList.toggle("active",b.dataset.auth===mode));$("#nameField").classList.toggle("hidden",mode!=="signup");$("#authTitle").textContent=mode==="signup"?"Join TrackMyBus":"Welcome back";$("#authSubmit").textContent=mode==="signup"?"Create account":"Login"}
$$(".tab").forEach(b=>b.addEventListener("click",()=>{selectedTab=b.dataset.tab;$$(".tab").forEach(t=>t.classList.toggle("active",t===b));renderSide()}));
$("#planBtn").addEventListener("click",planRoute);$("#swapStops").addEventListener("click",()=>{const a=$("#fromStop").value;$("#fromStop").value=$("#toStop").value;$("#toStop").value=a});
$$(".suggestions button").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.from)$("#fromStop").value=b.dataset.from;if(b.dataset.to)$("#toStop").value=b.dataset.to}));
$("#quickSearch").addEventListener("submit",e=>{e.preventDefault();const q=$("#quickQuery").value.trim().toLowerCase();if(!q){showToast("Enter a route number, bus ID or stop name.");return}const match=stops.find(s=>s.name.toLowerCase().includes(q))||routes.find(r=>(r.code+" "+r.name).toLowerCase().includes(q))||busData.find(b=>b.id.toLowerCase().includes(q));if(match){location.hash="#live";selectedTab=match.id?"buses":"stops";$$(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===selectedTab));renderSide();showToast("Showing matching transit information.")}else showToast("No matching stop or route found in demo data.")});
$("#zoomIn").onclick=()=>{zoom=Math.min(1.5,zoom+.1);$("#mapCanvas svg").style.transform=`scale(${zoom})`};$("#zoomOut").onclick=()=>{zoom=Math.max(.8,zoom-.1);$("#mapCanvas svg").style.transform=`scale(${zoom})`};
$("#menuToggle").onclick=()=>$(".main-nav").classList.toggle("open");$$(".nav-link").forEach(a=>a.addEventListener("click",()=>{$$(".nav-link").forEach(x=>x.classList.remove("active"));a.classList.add("active");$(".main-nav").classList.remove("open")}));
$("#loginBtn").onclick=()=>openAuth("login");$("#signInBtn").onclick=()=>openAuth("signup");$("#closeModal").onclick=()=>$("#authModal").classList.remove("show");$("#authModal").addEventListener("click",e=>{if(e.target.id==="authModal")$("#authModal").classList.remove("show")});$$("[data-auth]").forEach(b=>b.onclick=()=>setAuthMode(b.dataset.auth));
$("#authForm").addEventListener("submit",e=>{e.preventDefault();const mode=$(".auth-switch button.active").dataset.auth;const name=$("#authName").value.trim();const email=$("#authEmail").value.trim();if(mode==="signup"&&!name){showToast("Please enter your name.");return}localStorage.setItem("trackmybus_demo_user",JSON.stringify({name:name||email.split("@")[0],email}));$("#authModal").classList.remove("show");showToast(mode==="signup"?"Demo account created. Welcome!":"Signed in for this demo.");});
$("#routeGrid").addEventListener("click",async e=>{const btn=e.target.closest("[data-route]");if(btn){activeRoute=Number(btn.dataset.route);const chosen=routes[activeRoute];location.hash="#live";if(!chosen) return;try{const res=await fetch(`${API_BASE}/routes/${chosen.id}/stops`);if(!res.ok) throw new Error();const payload=await res.json();const stopNames=(payload?.data?.stops||[]).map(s=>s.stop_name);showToast(stopNames.length?`${chosen.name}: ${stopNames.join(" → ")}`:`Selected ${chosen.name}`)}catch{showToast(`Selected ${chosen.name}`)}}});
async function fetchBusEta(busId){
 try{
  const res=await fetch(`${API_BASE}/buses/${busId}/eta`);
  if(!res.ok) return null;
  const payload=await res.json();
  return payload?.data?.eta_minutes ?? null;
 }catch{
  return null;
 }
}
async function fetchAndRenderBuses(){
 if(isFetchingBuses) return;
 isFetchingBuses=true;
 try{
  const res=await fetch(`${API_BASE}/buses`);
  if(!res.ok) throw new Error(`HTTP ${res.status}`);
  const payload=await res.json();
  const rawBuses=Array.isArray(payload?.data)?payload.data:[];
  const etas=await Promise.all(rawBuses.map(b=>fetchBusEta(b.id)));
  busData=rawBuses.map((b,idx)=>{
   const latestPos=Array.isArray(b.bus_positions)?b.bus_positions[0]:null;
   return {
    busId:b.id,
    id:b.bus_number,
    routeId:b.route_id,
    route:b.routes?.route_name || `Route ${b.route_id}`,
    speed:latestPos?.speed ?? null,
    latitude:latestPos?.latitude ?? null,
    longitude:latestPos?.longitude ?? null,
    recordedAt:latestPos?.recorded_at ?? null,
    eta:etas[idx]
   };
  });
  busFetchError=null;
  $("#statBuses").textContent=payload?.count ?? busData.length;
 }catch(err){
  busFetchError=err instanceof Error ? err.message : "Failed to fetch buses";
 }finally{
  isLoadingBuses=false;
  isFetchingBuses=false;
  renderMap();
  if(selectedTab==="buses") renderSide();
 }
}
function startBusPolling(){
 if(busPollTimer!==null) return;
 fetchAndRenderBuses();
 busPollTimer=setInterval(fetchAndRenderBuses,POLL_INTERVAL_MS);
}
async function fetchAndRenderStops(){
 try{
  const res=await fetch(`${API_BASE}/stops`);
  if(!res.ok) throw new Error(`HTTP ${res.status}`);
  const payload=await res.json();
  const rawStops=Array.isArray(payload?.data)?payload.data:[];
  stops=rawStops.map(s=>{
   const coords=s.latitude!=null && s.longitude!=null ? projectLatLonToSvg(s.latitude,s.longitude) : {x:null,y:null};
   return {
    id:s.id,
    name:s.stop_name,
    latitude:s.latitude,
    longitude:s.longitude,
    x:coords.x,
    y:coords.y
   };
  });
  stopsFetchError=null;
 }catch(err){
  stopsFetchError=err instanceof Error ? err.message : "Failed to fetch stops";
 }finally{
  isLoadingStops=false;
  fillStops();
  renderMap();
  if(selectedTab==="stops") renderSide();
 }
}
async function fetchAndRenderRoutes(){
 try{
  const res=await fetch(`${API_BASE}/routes`);
  if(!res.ok) throw new Error(`HTTP ${res.status}`);
  const payload=await res.json();
  const rawRoutes=Array.isArray(payload?.data)?payload.data:[];
  routes=rawRoutes.map(r=>{
   const meta=ROUTE_META[r.id]||{};
   return {
    id:r.id,
    code:meta.code||`ROUTE-${r.id}`,
    name:r.route_name,
    from:r.start_point,
    to:r.end_point,
    via:meta.via||`${r.start_point} · ${r.end_point}`,
    time:meta.time||30,
    fare:meta.fare||30,
    frequency:meta.frequency||"Every 15 min",
    first:meta.first||"06:00 AM",
    last:meta.last||"10:00 PM",
    color:meta.color||"#43d6b0"
   };
  });
  routesFetchError=null;
 }catch(err){
  routesFetchError=err instanceof Error ? err.message : "Failed to fetch routes";
 }finally{
  isLoadingRoutes=false;
  renderRoutes();
 }
}
async function fetchAndRenderAlerts(){
 try{
  const res=await fetch(`${API_BASE}/alerts`);
  if(!res.ok) throw new Error(`HTTP ${res.status}`);
  const payload=await res.json();
  alerts=Array.isArray(payload?.data)?payload.data:[];
  alertsFetchError=null;
  const badge=document.querySelector('.tab[data-tab="alerts"] .count');
  if(badge) badge.textContent=String(alerts.length);
 }catch(err){
  alertsFetchError=err instanceof Error ? err.message : "Failed to fetch alerts";
 }finally{
  isLoadingAlerts=false;
  if(selectedTab==="alerts") renderSide();
 }
}
fillStops();renderSide();renderMap();renderRoutes();fetchAndRenderStops();fetchAndRenderRoutes();fetchAndRenderAlerts();startBusPolling();
