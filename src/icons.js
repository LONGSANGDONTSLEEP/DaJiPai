'use strict';
const icons={
spark:'M10 3c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9ZM19 2v6m-3-3h6m-3 12v4m-2-2h4',
db:'M3 5a9 3 0 1 0 18 0 9 3 0 1 0-18 0v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0',
save:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z',
search:'M17 10.5a6.8 6.8 0 1 1-13.6 0 6.8 6.8 0 1 1 13.6 0ZM15.6 15.6l5.1 5.1',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4.8 2.4c-1.4 1-1.8 1.3-1.8 2.6M12 17h.01',
desk:'M4 4h16q1.5 0 1.5 1.5v10Q21.5 17 20 17H4q-1.5 0-1.5-1.5v-10Q2.5 4 4 4ZM12 17v4m-4 0h8',
lap:'M4 16V6q0-2 2-2h12q2 0 2 2v10M4 16h16l2 3q0 1-2 1H4q-2 0-2-1z',
office:'M3 7h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Zm5 0V5q0-2 2-2h4q2 0 2 2v2M2 11q10 5 20 0M12 12v3',
game:'M7 6h10q3.4 0 4.2 5l1 5q.6 5-3.2 3l-4-4H9l-4 4q-3.8 2-3.2-3l1-5Q3.6 6 7 6ZM6 10.5h4m-2-2v4m7-1.5h.01m2.6-2h.01',
edit:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM15 5l4 4',
list:'M8 5H5q-1 0-1 1v14q0 1 1 1h14q1 0 1-1V6q0-1-1-1h-3M8 3h8v4H8ZM8 12l1 1 2-2m3 1h2m-8 5 1 1 2-2m3 1h2',
shield:'M12 2 3.5 5v6q0 7 8.5 11 8.5-4 8.5-11V5zM8.5 11.5l2.5 2.6L16 9',
chev:'m9 5 7 7-7 7',swap:'M3 8h17l-4-4M21 16H4l4 4',
pin:'m14 3 7 7-4 1-4 5-.4 4-9-9 4-.4 5-4zM8 16l-5 5',
download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 1 1 1h14q1 0 1-1v-4',
bulb:'M9 17c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8ZM10 21h4',
alert:'M10.5 4q1.5-2.5 3 0l8.2 14q1 2-1.2 2h-17q-2.2 0-1.2-2ZM12 9v4m0 3h.01',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9h.01',
close:'M6 6l12 12M6 18 18 6',ok:'m4 12 5 5L20 6',
link:'M13 4h7v7M20 4 10 14M9 5H5Q3 5 3 7v12q0 2 2 2h12q2 0 2-2v-4',
reset:'M4 11a8 8 0 1 1 2 7M4 5v6h6',
back:'M21 12H4m7-7-7 7 7 7',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
compare:'M3 3h7v18H3Zm11 0h7v18h-7z',wallet:'M5 6h14q2 0 2 2v11H5q-2 0-2-2V6q0-2 2-2l11-2v4M21 11h-6v4h6'
};
const ic=(name,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
