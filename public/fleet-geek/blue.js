import {sources} from './blue-sources.js';
import {icon,iconURL,colors,types} from './blue-icons.js';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n.toLocaleString('en-US');
const branches={usn:'Navy',usa:'Army',usaf:'Air Force',usmc:'Marine Corps',armyNationalGuard:'Army National Guard',airNationalGuard:'Air National Guard',usar:'Army Reserve',afr:'Air Force Reserve',usmcr:'Marine Corps Reserve',usnr:'Navy Reserve',whs:'Washington Headquarters Services',other:'Other'};
const timestamp=r=>r.mock?`${r.timestamp.replace('T',' ').replace('Z',' UTC')} · simulated`:r.sourceDate?`${r.sourceDate} · source report; retrieved ${r.retrieved}`:`${r.retrieved} · retrieved; observation time unknown`;
const rowTime=t=>`<time datetime="${esc(t)}">${esc(t.replace('T',' ').replace('Z',' UTC'))}</time>`;
const repos=[
 ['koala73 / worldmonitor','https://github.com/koala73/worldmonitor','A layered global map with zoom-aware detail, country filters and source context. AGPL-3.0.','Patterns adopted here: smaller zoom-aware silhouettes, country filtering and compact inspection. No application code copied; its feeds are not verified military inventories.'],
 ['publicoversight / united-states-military-bases-in-europe','https://github.com/publicoversight/united-states-military-bases-in-europe','A European basing map referencing CRS Appendix B. Selected location facts help position our separately sourced overseas layer.','Community coordinates, not surveyed boundaries. No top-level license found; no application code, descriptive prose, personnel or weapon counts imported.'],
 ['meflynn / troopdata','https://github.com/meflynn/troopdata','Historical country-year troop deployments, basing and military construction data. A useful foundation for a future historical timeline.','Historical research data, not live units, stockpiles or readiness. Reviewed as a candidate; not loaded into this map.'],
 ['Divyonic / obsidian-osint','https://github.com/Divyonic/obsidian-osint','Closest match: aircraft feeds, OSM bases, curated overseas sites, AIS vessels and observed on-ground counts. MIT; last push Jun 5, 2026.','README explicitly excludes personnel and weapon counts. AIS can fall back to a sample fleet. Small project; completeness not validated.'],
 ['wiedehopf / tar1090','https://github.com/wiedehopf/tar1090','Aircraft map frontend for readsb / dump1090; useful aircraft symbology and airborne/on-ground display. Last push Nov 21, 2026.','Software, not a universal dataset. Ground-state observations require reception; no readiness or weapons stocks. Review bundled licenses before reuse.'],
 ['adsbfi / opendata','https://github.com/adsbfi/opendata','Documented aircraft API including military-marked observations. Public rate limit: one request per second.','Personal/noncommercial terms and attribution required. Not every military aircraft broadcasts; a military flag is not verified mission status.'],
 ['davidmegginson / ourairports-data','https://github.com/davidmegginson/ourairports-data','Daily community airport and runway CSV exports; public-domain dedication.','Airport reference data, not authoritative military basing, parked aircraft counts, fuel stocks or readiness.'],
 ['aisstream / example','https://github.com/aisstream/example','Examples for AISStream vessel messages over WebSocket. An API key and a server-side bridge would be needed.','Only received transmissions, not all warships. No munition or fuel inventories. No top-level repository license detected; review service terms separately.'],
 ['pydcs / dcs','https://github.com/pydcs/dcs','Simulator aircraft, ships and weapons reference data; LGPL-3.0. Last push Nov 28, 2026.','Game-oriented catalog, not authoritative current military inventory. Useful for mock assets; real compatibility needs separate verification.']
];
$('#source-rows').innerHTML=sources.map(([n,u,use,limit])=>`<tr><td><a href="${u}" target="_blank" rel="noopener">${n}</a></td><td>${use}</td><td>${limit}</td></tr>`).join('');
$('#repo-rows').innerHTML=repos.map(([n,u,use,limit])=>`<tr><td><a href="${u}" target="_blank" rel="noopener">${n}</a></td><td>${use}</td><td>${limit}</td></tr>`).join('');
$('#legend-symbols').innerHTML=[['bases','Node · Base',''],['airfields','Node · Airfield',''],['ships','Asset · Vessel',''],['planes','Plane · In air','In air'],['planes','Plane · On ground','On ground']].map(([k,n,s])=>`<div>${icon(k,s)}<span>${n}</span></div>`).join('');
let records=[],filtered=[],selected=null,view,layer,Graphic,highlightLayer,hoverSequence=0;
function hideTip(){hoverSequence++;$('#map-tip').hidden=true;}
function markerSize(r){return (r.mock?16:12)+(view?.zoom>=6?4:view?.zoom>=4?2:0);}
function renderMap(){if(!layer)return;layer.removeAll();layer.addMany(filtered.map(r=>new Graphic({geometry:{type:'point',longitude:r.lon,latitude:r.lat},symbol:{type:'picture-marker',url:iconURL(r.kind,r.state,r.mock),width:markerSize(r),height:markerSize(r)},attributes:{id:r.id}})));}
function fillPicker(id,rows,placeholder){
 const picker=$('#'+id);picker.innerHTML=`<option value="">${placeholder}</option>`;
 rows.sort((a,b)=>a.name.localeCompare(b.name)).forEach(r=>{const o=document.createElement('option');o.value=r.id;o.textContent=`${r.name} · ${r.mock?types[r.kind]:r.country}`;picker.append(o);});
 picker.value=rows.some(r=>r.id===selected?.id)?selected.id:'';picker.disabled=!rows.length;
}
function render(){
 const q=$('#search').value.trim().toLowerCase(),mode=$('#data-mode').value,branch=$('#branch').value,flight=$('#flight-state').value,country=$('#country').value,geography=$('#geography').value;
 const kinds=[...document.querySelectorAll('[data-kind]:checked')].map(e=>e.dataset.kind);
 filtered=records.filter(r=>kinds.includes(r.kind)&&(mode==='both'||(mode==='mock')===!!r.mock)&&(branch==='all'||r.branch===branch)&&(r.kind!=='planes'||flight==='all'||flight===r.state)&&(country==='all'||(!r.mock&&r.country===country))&&(geography==='all'||(!r.mock&&(geography==='shared'?r.shared:r.overseas)))&&`${r.name} ${r.country} ${r.branch} ${r.model||''} ${r.icao||''}`.toLowerCase().includes(q));
 $('#matches').textContent=`${fmt(filtered.filter(r=>!r.mock).length)} public records · ${filtered.filter(r=>r.mock).length} fictional assets`;
 const demos=filtered.filter(r=>r.mock);$('#scenario-count').textContent=`${demos.length} / ${records.filter(r=>r.mock).length} fictional assets match filters`;
 if(selected&&!filtered.some(r=>r.id===selected.id)){selected=null;highlightLayer?.removeAll();$('#detail').innerHTML='<p>Select an asset from a dropdown or click a map silhouette.</p>';$('#record-summary').textContent='Record details · select an asset or map marker';$('#record-panel').open=false;}
 fillPicker('scenario-select',demos,demos.length?'Choose a fictional asset':'No fictional assets match');
 fillPicker('public-select',filtered.filter(r=>!r.mock),filtered.some(r=>!r.mock)?'Choose a public location':'No public locations match');
 $('#fit-results').disabled=!filtered.length;$('#export-results').disabled=!filtered.length;
 hideTip();renderMap();
}
function table(title,headers,rows,subtitle=''){return `<section class="inventory-panel"><h3>${title}</h3>${subtitle?`<p>${subtitle}</p>`:''}<div class="inventory-scroll"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div></section>`;}
function renderMunitions(){if(!selected?.mock)return;const q=$('#munition-search').value.toLowerCase(),mode=$('#munition-mode').value;const rows=selected.munitions.filter(w=>(mode==='all'||w.available>0)&&`${w.name} ${w.family} ${w.catalog}`.toLowerCase().includes(q));$('#munition-count').textContent=`${rows.length} / ${selected.munitions.length} catalog entries`;
 $('#munition-rows').innerHTML=rows.length?rows.map(w=>`<tr><td><strong>${esc(w.name)}</strong><small>${esc(w.catalog)} · ${esc(w.note)}</small></td><td>${fmt(w.available)}</td><td>${fmt(w.reserved)}</td><td>${fmt(w.available+w.reserved)}</td><td>${rowTime(w.timestamp)}</td></tr>`).join(''):'<tr><td colspan="5">No munitions match these filters.</td></tr>';}
function select(r,pan=true){
 if(!r)return;
 selected=r;render();
 $('#record-summary').textContent=`${r.mock?'Fictional asset':'Public location'} · ${r.name}`;
 $('#record-panel').open=true;
 const header=`<div class="detail-heading"><div class="detail-emblem">${icon(r.kind,r.state,r.mock)}<b>${esc(r.emblem||types[r.kind].slice(0,2).toUpperCase())}</b></div><div><p class="eyebrow">${r.mock?'FICTIONAL SCENARIO RECORD':'PUBLIC CATALOG RECORD'} / ${types[r.kind].toUpperCase()}</p><h2>${esc(r.name)}</h2><p>${esc(r.model||r.branch)}${r.state?' · '+esc(r.state):''}</p><p class="record-time">${esc(timestamp(r))}</p></div></div>`;
 if(!r.mock){const status={act:'Active',care:'Caretaker',clsd:'Closed',excs:'Excess',semi:'Semi-active'}[r.status]||r.status;
 const facts=[['Host country / territory',r.country],['Reporting branch / category',r.branch],['Source status',status],...(r.overseas?[['U.S. presence / access',r.arrangement],['Point accuracy',r.precision],['Source report date',r.sourceDate]]:[]),['Fuel inventory','Unknown'],['Munitions available','Unknown'],['Platforms / mission capability','Unknown'],['Units present','Unknown']];
 const evidence=r.overseas?`<p class="source-links"><a href="${esc(r.sourceURL)}" target="_blank" rel="noopener">CRS basing report · July 2024 ↗</a><a href="${esc(r.coordSource)}" target="_blank" rel="noopener">Coordinate source ↗</a>${r.shared?`<a href="${esc(r.arrangementSource)}" target="_blank" rel="noopener">Shared / access evidence ↗</a>`:''}</p>`:'';
 $('#detail').innerHTML=header+table('Published record',['Field','Value','Data timestamp'],facts.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v)}</td><td>${esc(timestamp(r))}</td></tr>`),r.overseas?'U.S. presence is documented in a dated public report; this is not a confirmation of current operations. Coordinates are approximate. An unspecified sharing arrangement does not mean exclusive U.S. ownership.':`The date is when this catalog was retrieved, not when the source last observed the site. Public inventory and readiness have not been inferred. <a href="${sources[r.kind==='bases'?0:3][1]}" target="_blank" rel="noopener">Open source layer</a>`)+evidence;
 }else{
 const total=r.platforms.reduce((n,p)=>n+p.count,0),mc=r.platforms.reduce((n,p)=>n+p.missionCapable,0),stock=r.munitions.reduce((n,w)=>n+w.available,0);
 $('#detail').innerHTML=header+`<p class="scenario-note"><strong>ALL QUANTITIES AND TIMESTAMPS BELOW ARE SIMULATED.</strong> ${esc(r.assumptions)} Mission capable is a fictional serviceability label, not a sortie forecast.</p><div class="summary-grid"><div><span>Platforms</span><strong>${total}</strong></div><div><span>Mission capable</span><strong>${mc}<small> / ${total}</small></strong></div><div><span>Not mission capable</span><strong>${total-mc}</strong></div><div><span>Available munitions · units</span><strong>${fmt(stock)}</strong></div></div><div class="inventory-grid">`+
 table(r.kind==='airfields'?'Air platforms':r.kind==='ships'?'Embarked platforms':'Platforms',['Platform','Total','MC','Not MC','Simulated timestamp'],r.platforms.map(p=>`<tr><td>${esc(p.name)}</td><td>${p.count}</td><td class="capable">${p.missionCapable}</td><td class="not-capable">${p.notMissionCapable}</td><td>${rowTime(p.timestamp)}</td></tr>`),'MC = mission capable. Total = MC + not MC. Fictional counts; no live availability is implied.')+
 table('Fuels',['Fuel / purpose','US gallons','Simulated timestamp'],r.fuels.map(f=>`<tr><td>${esc(f.name)}</td><td>${fmt(f.gallons)}</td><td>${rowTime(f.timestamp)}</td></tr>`),'Scenario stock assumptions, not measured quantities or published tank capacities.')+
 table('Units present',['Fictional unit','Personnel','Simulated timestamp'],r.units.map(u=>`<tr><td>${esc(u.name)}</td><td>${fmt(u.personnel)}</td><td>${rowTime(u.timestamp)}</td></tr>`),'Illustrative units and personnel; no real unit deployment is represented.')+
 `</div><section class="inventory-panel munition-panel"><div class="section-head"><div><h3>${r.kind==='ships'?'Magazine & aviation stores':'Munitions available'}</h3><p>15 Rocket Nerd entries + 68 GBU designations. Quantities are fictional; zero means not stocked in this scenario. This is a partial weapons catalog, not a complete magazine or validated aircraft loadout.</p></div></div><div class="munition-controls"><label>Find munition<input type="search" id="munition-search" placeholder="Search GBU, LRASM, Harpoon…"></label><label>Show<select id="munition-mode"><option value="stocked">Stocked in scenario</option><option value="all">Entire catalog, including zero</option></select></label><span id="munition-count"></span></div><div class="inventory-scroll"><table><thead><tr><th>Munition / catalog</th><th>Available</th><th>Reserved</th><th>On hand</th><th>Simulated timestamp</th></tr></thead><tbody id="munition-rows"></tbody></table></div><p>On hand = available + reserved. Historical, experimental and unstocked designations remain visible in the full catalog. Variants may be different configurations of one weapon family.</p></section>`;
 $('#munition-search').addEventListener('input',renderMunitions);$('#munition-mode').addEventListener('change',renderMunitions);renderMunitions();
 }
 if(highlightLayer){highlightLayer.removeAll();highlightLayer.add(new Graphic({geometry:{type:'point',longitude:r.lon,latitude:r.lat},symbol:{type:'simple-marker',size:27,color:[0,0,0,0],outline:{color:'white',width:1.5}}}));if(pan)view.goTo({center:[r.lon,r.lat],zoom:Math.max(view.zoom,5)},{duration:500}).catch(()=>{});}
}
for(const id of ['scenario-select','public-select'])$('#'+id).addEventListener('change',e=>select(records.find(r=>r.id===e.target.value)));
for(const id of ['search','data-mode','branch','flight-state','country','geography'])$('#'+id).addEventListener(id==='search'?'input':'change',render);
document.querySelectorAll('[data-kind]').forEach(el=>el.addEventListener('change',render));
$('#fit-results').onclick=()=>{if(!view||!filtered.length)return;hideTip();view.goTo({target:layer.graphics.toArray().map(g=>g.geometry),...(filtered.length===1?{zoom:8}:{})},{duration:600}).catch(()=>{});};
$('#export-results').onclick=()=>{
 const data={type:'FeatureCollection',metadata:{exportedAt:new Date().toISOString(),note:'Static public reference locations and/or fictional scenario points; not live operations. Date and provenance are retained per record.'},features:filtered.map(r=>({type:'Feature',id:r.id,geometry:{type:'Point',coordinates:[r.lon,r.lat]},properties:{name:r.name,type:types[r.kind],country:r.country,branch:r.branch,fictional:!!r.mock,state:r.state||null,sourceDate:r.sourceDate||null,retrieved:r.retrieved||null,simulatedTimestamp:r.mock?r.timestamp:null,sourceURL:r.mock?null:r.sourceURL||sources[r.kind==='bases'?0:3][1],coordinateSource:r.coordSource||null,precision:r.precision||null,sharedOrAccess:r.shared??null,arrangement:r.arrangement||null,status:r.status||null}}))};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/geo+json'}));const a=document.createElement('a');a.href=url;a.download='fleet-geek-filtered.geojson';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
const regions={world:{center:[-30,20],zoom:2},us:{center:[-98,38],zoom:4},pacific:{center:[165,15],zoom:3},europe:{center:[15,48],zoom:4}};
document.querySelectorAll('[data-region]').forEach(b=>b.onclick=()=>{hideTip();view?.goTo(regions[b.dataset.region]).catch(()=>{});});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip();});
try{
 const responses=await Promise.all(['data/blue-inventory.json','data/blue-scenario.json','data/blue-overseas.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json();})));
 const [data,scenario,overseas]=responses;
 const countries={'USA':'United States','UNITED STATES':'United States','GUAM':'Guam','WAKE ISLAND':'Wake Island'};
 records=[...data.records.map(r=>({...r,country:countries[r.country]||r.country,branch:branches[r.branch]||r.branch,retrieved:data.retrieved})),...overseas.records,...scenario.assets];
 $('#total').textContent=`${fmt(data.records.length+overseas.records.length)} PUBLIC + ${scenario.assets.length} FICTIONAL`;
 [...new Set(records.map(r=>r.branch))].sort().forEach(b=>{const o=document.createElement('option');o.value=b;o.textContent=b;$('#branch').append(o);});
 [...new Set(records.filter(r=>!r.mock).map(r=>r.country))].sort().forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=c;$('#country').append(o);});render();
}catch(e){$('#matches').textContent='Catalog failed to load';$('#detail').textContent='Reload to retry loading the public catalog and scenario.';console.error(e);}
try{
 for(let i=0;i<150&&!window.$arcgis;i++)await new Promise(r=>setTimeout(r,100));if(!window.$arcgis)throw Error('ArcGIS unavailable');
 const [Map,MapView,G,GraphicsLayer,TileLayer,Basemap,reactiveUtils]=await $arcgis.import(['@arcgis/core/Map.js','@arcgis/core/views/MapView.js','@arcgis/core/Graphic.js','@arcgis/core/layers/GraphicsLayer.js','@arcgis/core/layers/TileLayer.js','@arcgis/core/Basemap.js','@arcgis/core/core/reactiveUtils.js']);
 Graphic=G;layer=new GraphicsLayer();highlightLayer=new GraphicsLayer();
 const base=new Basemap({baseLayers:[new TileLayer({url:'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer'})],referenceLayers:[new TileLayer({url:'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer'})]});
 $('#map-status').remove();view=new MapView({container:'map',map:new Map({basemap:base,layers:[layer,highlightLayer]}),center:[15,28],zoom:2,constraints:{minZoom:2,maxZoom:16},popupEnabled:false});await view.when();renderMap();if(selected)select(selected,false);
 reactiveUtils.watch(()=>view.zoom>=6?2:view.zoom>=4?1:0,renderMap);
 const hitRecord=async event=>{const hit=await view.hitTest(event,{include:layer});const id=hit.results.find(h=>h.graphic?.attributes?.id)?.graphic.attributes.id;return records.find(r=>r.id===id);};
 view.on('click',async event=>{const r=await hitRecord(event);hideTip();if(r){select(r,false);$('#detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}});
 let lastHover=0;
 view.on('pointer-move',async event=>{if(performance.now()-lastHover<65)return;lastHover=performance.now();const seq=++hoverSequence;const r=await hitRecord(event);if(seq!==hoverSequence)return;const tip=$('#map-tip');if(!r){tip.hidden=true;return;}tip.innerHTML=`<div class="tip-emblem">${icon(r.kind,r.state,r.mock)}</div><div><strong>${esc(r.name)}</strong><span>${types[r.kind]}${r.state?' · '+esc(r.state):''} · ${r.mock?'Fictional':'Public · '+esc(r.country)}</span>${r.shared?'<span>Shared / access location</span>':''}<small>${esc(timestamp(r))}</small></div>`;tip.hidden=false;const bounds=$('.map-shell').getBoundingClientRect();tip.style.left=Math.max(8,Math.min(event.x+18,bounds.width-tip.offsetWidth-8))+'px';tip.style.top=Math.max(8,Math.min(event.y+18,bounds.height-tip.offsetHeight-8))+'px';});
 view.on('pointer-leave',hideTip);view.on('drag',hideTip);
}catch(e){$('#map-status')?.remove();const p=document.createElement('p');p.className='map-message';p.textContent='Map service could not load. Record dropdowns remain available below. Reload to retry.';$('#map').append(p);console.error(e);}
