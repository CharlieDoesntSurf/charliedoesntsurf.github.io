export const colors={bases:'#58f0a6',airfields:'#b7aaff',ships:'#f0a78d',planes:'#f2f3f3'};
export const types={bases:'Base',airfields:'Airfield',ships:'Vessel',planes:'Plane'};
export function icon(kind,state='',mock=false){
 const shapes={bases:'<path d="M3 29V14L16 5l13 9v15H19v-9h-6v9Z"/><path d="M24 11V2h7v5h-7"/>',airfields:'<path d="M10 30 13 2h6l3 28Z"/><path d="M16 5v4m0 4v4m0 4v5M4 24h24" fill="none" stroke="#0b0b0b" stroke-width="2"/>',ships:'<path d="m2 23 5 7h20l4-7-15-4ZM7 21v-9h17v9M14 12V3h3v9M17 6h7v5"/>',planes:'<path d="m16 2 3 12 12 7v4l-12-4v6l5 3v2l-8-2-8 2v-2l5-3v-6L1 25v-4l12-7Z"/>'};
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 38" aria-hidden="true"><g transform="translate(2 2)" fill="${colors[kind]}" stroke="#080b09" stroke-width="1" stroke-linejoin="round">${shapes[kind]}${kind==='planes'&&state==='On ground'?'<path d="M3 35h27" fill="none" stroke="#58f0a6" stroke-width="3"/>':''}</g></svg>`;
}
export const iconURL=(kind,state,mock)=>'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(icon(kind,state,mock));
