import { chromium } from 'playwright';
const svg = (pad, bg) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<rect width="512" height="512" fill="${bg}"/><g transform="translate(${pad} ${pad}) scale(${(512-2*pad)/512})">
<ellipse cx="256" cy="330" rx="150" ry="120" fill="#fff4dc"/><ellipse cx="220" cy="350" rx="80" ry="55" fill="#e9d3a6"/>
<circle cx="340" cy="210" r="62" fill="#fff4dc"/><circle cx="325" cy="135" r="28" fill="#e8483c"/><circle cx="360" cy="140" r="22" fill="#e8483c"/>
<path d="M392 205 L450 225 L392 245Z" fill="#f3a31b"/><circle cx="360" cy="198" r="10" fill="#222"/></g></svg>`;
const b = await chromium.launch(); const p = await b.newPage();
for (const [name, size, pad, bg] of [['icon-180',180,40,'#5fb85a'],['icon-192',192,40,'#5fb85a'],['icon-512',512,40,'#5fb85a'],['icon-maskable-512',512,100,'#5fb85a']]) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<body style="margin:0"><img style="width:${size}px;height:${size}px" src="data:image/svg+xml;utf8,${encodeURIComponent(svg(pad,bg))}"></body>`);
  await p.screenshot({ path: `public/icons/${name}.png` });
}
await b.close();
