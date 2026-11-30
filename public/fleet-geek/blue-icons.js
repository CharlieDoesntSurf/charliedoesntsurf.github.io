export const colors={bases:'#58f0a6',airfields:'#a29ce0',ships:'#eaa18d',planes:'#f2f3f3'};
export const types={bases:'Base',airfields:'Airfield',ships:'Vessel',planes:'Plane'};
export function icon(kind,state='',mock=false){
 const shapes={bases:'<path d="M7 26V12l9-6 9 6v14H7Z"/><path d="M12 26v-8h8v8M11 13h2m6 0h2"/>',airfields:'<path d="M11 27 14 5h4l3 22ZM16 8v3m0 3v3m0 3v3M6 22h20"/>',ships:'<path d="m4 21 4 6h16l4-6-12-3ZM10 19V12h12v8M15 12V6h4v6M3 29q4-3 8 0t8 0 10 0"/>',planes:'<path d="m16 4 2 10 10 6v3l-10-3v6l4 3v2l-6-2-6 2v-2l4-3v-6-0l-10 3v-3l10-6Z"/>'};
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect x="1" y="1" width="38" height="38" rx="9" fill="#101513" stroke="${colors[kind]}" stroke-width="1.5"/><g transform="translate(4 2)" fill="none" stroke="${colors[kind]}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shapes[kind]}${kind==='planes'&&state==='On ground'?'<path d="M5 33h22" stroke-width="3"/>':''}</g>${mock?'<circle cx="33" cy="7" r="7" fill="#58f0a6"/><text x="33" y="10" text-anchor="middle" fill="#07110b" font-family="sans-serif" font-weight="bold" font-size="9">M</text>':''}</svg>`;
}
export const iconURL=(kind,state,mock)=>'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(icon(kind,state,mock));
