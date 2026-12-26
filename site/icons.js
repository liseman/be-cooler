const glyphs={
info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-10v.5"/>',
cards:'<rect x="8" y="4" width="13" height="17" rx="2"/><path d="M5 5 2 6l2 13 1 .5M14.5 8v8m-3.5-4h7"/>',
sound:'<path d="M3 9h4l5-4v14l-5-4H3zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
mute:'<path d="M3 9h4l5-4v14l-5-4H3zm13 0 6 6m0-6-6 6"/>',
reset:'<path d="M3 4v6h6M3.2 9a9 9 0 1 1 .8 8"/>',
shuffle:'<path d="M3 6h3c5 0 6 12 11 12h4m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"/>',
x:'<path d="M3 3h5.8L22 21h-6L3 3Zm18 0L14 11m-4 3-7 7" stroke-width="1.8"/>',
die:'<g transform="rotate(-14 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.1m8 8h.1m-4-4h.1m4-4h.1m-8 8h.1" stroke-width="3.4"/></g>',
save:'<path d="M12 2v13m5-5-5 5-5-5M3 15v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5"/>',
link:'<path d="M10 7l3-3a5 5 0 1 1 7 7l-3 3M7 10l-3 3a5 5 0 1 0 7 7l3-3M8.5 15.5l7-7"/>',
close:'<path d="m5 5 14 14M5 19 19 5"/>',bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7z" fill="#ffda38"/>',
plane:'<path d="m18 35-12-1-4 4 13 6 5 13 5-4-1-11 12-9 8 23 6-6-2-27 8-7Q65 5 57 4q-5 0-12 6l-7 6L12 8l-6 6 22 12Z" fill="#68c5ff"/><path d="m23 36 29-25M8 50l-5 4m11 0-6 6" stroke-width="2.5"/>',
car:'<path d="m7 30 8-13q2-4 7-4h20q5 0 7 4l8 13v20H7Z" fill="#ff7043"/><path d="m14 30 6-11h24l6 11Zm-7 9h9m32 0h9" fill="#e4faff"/><path d="M5 31Q2 31 3 43l2 6h54l2-6q1-12-3-12Z" fill="#ff7043"/><path d="M8 49v5h8v-5m32 0v5h8v-5M26 40h12" fill="#171510"/><g fill="#fff6c1"><circle cx="14" cy="40" r="4.5"/><circle cx="50" cy="40" r="4.5"/></g>',
meat:'<path d="M18 25C29 5 54 3 59 24c7 23-24 28-39 31C0 61-3 40 18 25Z" fill="#ff9980"/><path d="M17 28C26 11 49 0 58 19 66 35 43 44 20 49 1 53-3 39 17 28Z" fill="#ff5b62"/><ellipse cx="42" cy="23" rx="8" ry="6" fill="white" transform="rotate(-39 42 23)"/><path d="M15 40q11-1 16-9m-10 4v-4" stroke="#fff2cc" stroke-width="3"/>',
kids:'<path d="M9 30q0-19 23-19t23 19c9-4 10 11 0 11-5 21-41 21-46 0-9 1-9-14 0-11Z" fill="#e1c0ff"/><path d="M32 19c-7 1-9-7-1-13q8 2 6 7M22 31v3m20-3v3m-16 8q6 6 12 0"/>',
snow:'<path stroke-width="7" d="M32 5v54M8 18l48 28M8 46l48-28M24 9l8 8 8-8M24 55l8-8 8 8M8 27l11-2-3-11m40 13-11-2 3-11M8 37l11 2-3 11m40-13-11 2 3 11"/><path stroke-width="3.1" stroke="#62e1c6" d="M32 5v54M8 18l48 28M8 46l48-28M24 9l8 8 8-8M24 55l8-8 8 8M8 27l11-2-3-11m40 13-11-2 3-11M8 37l11 2-3 11m40-13-11 2 3 11"/>',
balloon:'<path d="M29 40 31 49h6l3-11M5 20h5m-3-3v6m42 15h8m-4-4v8"/><path fill="#fffdf1" d="M16 19a18 18 0 0 1 36 0c0 12-12 24-18 24S16 31 16 19Z"/><path d="M33 4q-16 11 1 38Q50 15 33 4" fill="#ff975e"/><path d="M27 49h14l-2 11h-9Z" fill="#ffa339"/>',
barrel:'<path d="M7 17v31c0 11 49 11 49 0V17Z" fill="#98c751"/><ellipse cx="31.5" cy="17" rx="24.5" ry="8" fill="#eeffc7"/><path d="M5 29q25 12 53 0M5 42q25 12 53 0"/><circle cx="42" cy="17" r="3" fill="white"/>',
train:'<path d="M20 45 8 59m36-14 12 14m-40-5h32"/><rect x="10" y="5" rx="10" width="44" height="43" fill="#ff8861"/><path d="M16 17h32v13H16z" fill="#dbf7ff"/><path d="M32 17v13M26 11h12m-20 28h4m20 0h4"/>'
};
function icon(name){
 const large=['plane','car','meat','kids','snow','balloon','barrel','train'].includes(name);
 return '<svg aria-hidden="true" viewBox="0 0 '+(large?'64 64':'24 24')+'" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(large?'3.3':'2.1')+'" fill="none">'+glyphs[name]+'</svg>';
}
