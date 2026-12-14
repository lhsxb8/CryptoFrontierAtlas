// Original collection plates. Render offline with the project's Playwright
// Chromium. The site loads only the four transparent WebP exports.
import {writeFileSync} from 'node:fs';
import {chromium} from '@playwright/test';

function drawPlate(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 2400;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.translate(600, 334);
  ctx.lineJoin = 'round';
  const tau = 2 * Math.PI;
  const {sin, cos} = Math;
  const ivory = '#fff1cf', rose = '#ad3841', wine = '#752338', brown = '#663329';
  function paint(fill, stroke, width) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function path(points, stroke, width = 2, fill) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    if (fill) ctx.closePath();
    paint(fill, stroke, width);
  }
  function dot([x, y], radius, fill, stroke, width = 2) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    paint(fill, stroke, width);
  }
  function gradient(top, bottom, ...colors) {
    const wash = ctx.createLinearGradient(0, top, 24, bottom);
    colors.forEach((color, i) => wash.addColorStop(i / (colors.length - 1), color));
    return wash;
  }
  function guides(ink) {
    for (let i = -9; i <= 9; ++i) {
      path([[-700, 66*i], [700, 66*i]], ink+'22', 1);
      path([[66*i, -400], [66*i, 500]], ink+'22', 1);
      for (let j = -5; j <= 7; ++j) {
        if ((i+j)%3) continue;
        path([[66*i-5, 66*j], [66*i+5, 66*j]], ink+'6a', 1.5);
        path([[66*i, 66*j-5], [66*i, 66*j+5]], ink+'6a', 1.5);
      }
    }
    dot([0, 0], 305, null, ink+'6a', 1.3);
    for (let i = 0; i < 144; ++i) {
      const t = i*tau/144, r = i%6 ? 310 : 319;
      path([[305*cos(t), 305*sin(t)], [r*cos(t), r*sin(t)]], ink+'95', 1.4);
    }
  }

  // A tube around the trefoil, parameterized by longitude and meridian.
  // Sort the mesh in depth so the over/under crossings survive reduction.
  function trefoil() {
    guides(ivory);
    ctx.translate(0, 4);
    ctx.scale(.85, .85);
    ctx.rotate(-.35);
    const faces = [], rings = 168, sides = 32;
    function ring(i) {
      const t = tau*i/rings;
      const x = sin(t)+2*sin(2*t), y = cos(t)-2*cos(2*t), z = -sin(3*t);
      const dx = cos(t)+4*cos(2*t), dy = -sin(t)+4*sin(2*t), dz = -3*cos(3*t);
      const u = Math.hypot(dx,dy), v = Math.hypot(u,dz);
      return Array.from({length:sides+1}, (_, j) => {
        const a = tau*j/sides;
        const nx = -dy/u*cos(a) - dz*dx/(u*v)*sin(a);
        const ny =  dx/u*cos(a) - dz*dy/(u*v)*sin(a);
        const nz = u/v*sin(a);
        return [94*(x+.67*nx), 88*(y+.67*ny)-13, z+.67*nz, .8*nz-.34*nx-.55*ny];
      });
    }
    let a = ring(0);
    for (let i=0; i<rings; ++i) {
      const b = ring(i+1);
      for (let j=0; j<sides; ++j) {
        const points = [a[j], b[j], b[j+1], a[j+1]];
        const depth = points.reduce((s,p) => s+p[2],0)/4;
        const light = points.reduce((s,p) => s+p[3],0)/4;
        faces.push({points,depth,light,i,j});
      }
      a = b;
    }
    faces.sort((a,b) => a.depth-b.depth);
    for (const {points,depth,light,i,j} of faces) {
      const k = Math.max(0, Math.min(1, .43 + light*.5 + depth*.11));
      const tone = 'rgb(' + [135+120*k,32+207*k*k,44+145*k*k].join(',') + ')';
      path(points,tone,1.45,tone);
      const line = k>.68 ? '#953033b0' : '#ffe1a8c4';
      path([points[0],points[1]],line,j%4 ? .94 : 1.6);
      path([points[0],points[3]],line,i%3 ? .7 : 1.65);
    }
  }

  // Two AES states. One highlighted column separates under ShiftRows.
  function states() {
    guides(brown);
    ctx.scale(.93, .91);
    const point = (i,j,z) => [(i-2)*75-(j-2)*61,(i-2)*30+(j-2)*36+z];
    const tile = (x,y,z,inset) => [[0,0],[1,0],[1,1],[0,1]]
      .map(([i,j]) => point(x+inset+i*(1-2*inset),y+inset+j*(1-2*inset),z));
    const heights = [-114,126];
    for (const [x,y] of [[0,0],[4,0],[0,4],[4,4]]) {
      ctx.setLineDash([7,8]);
      path([point(x,y,-220),point(x,y,255)],brown+'a0',1.8);
      ctx.setLineDash([]);
      dot(point(x,y,-181),4.8,ivory,brown);
    }
    for (const z of heights.toReversed()) {
      const upper = z < 0;
      if (upper) {
        for (let y=0; y<4; ++y) {
          const [x1,y1] = point(1.5,y+.5,heights[0]);
          const [x2,y2] = point((5-y)%4+.5,y+.5,heights[1]);
          ctx.beginPath();
          ctx.moveTo(x1,y1);
          ctx.bezierCurveTo(x1,y1+175,x2,y2-175,x2,y2);
          paint(null,ivory,8);
          paint(null,wine,4);
          dot([x2,y2],8,ivory,wine,3);
        }
      }
      for (let sum=0; sum<=6; ++sum) for (let x=0; x<4; ++x) {
        const y=sum-x;
        if (y<0 || y>3) continue;
        const mark = x === (upper ? 1 : (5-y)%4);
        const top=tile(x,y,z,.027), base=tile(x,y,z+13,.027);
        const fill = mark ? rose : gradient(top[0][1],top[2][1],'#fff8e8','#f7d69c');
        for (const i of [1,2]) path([top[i],top[i+1],base[i+1],base[i]],brown,2,
          mark ? wine : i===1 ? '#d18f52' : '#a9693f');
        path(top,brown,2.2,fill);
        path(tile(x,y,z,.12),mark ? ivory+'bb' : brown+'60',1.35,'transparent');
        if (mark) dot(point(x+.5,y+.5,z),5.4,ivory);
      }
    }
  }

  function lattice() {
    guides(ivory);
    ctx.scale(1.34,1.34);
    const gold = '#ffc26d', plum = '#55304d';
    const p = (i,j,k) => [(i-.5)*118-(j-.5)*76+k*24, (i-.5)*38+(j-.5)*69-k*119+45];
    for (let k=-1; k<=1; ++k) {
      const layer = [p(0,0,k),p(1,0,k),p(1,1,k),p(0,1,k)];
      for (let i=-4; i<=5; ++i) {
        const edge = k===0 ? ivory+'74' : ivory+'36';
        path([p(-5,i,k),p(6,i,k)],edge,1.6);
        path([p(i,-5,k),p(i,6,k)],edge,1.6);
        if (k===0) {
          ctx.setLineDash([4,6]);
          for (let j=-3; j<=4; ++j) path([p(i,j,-1),p(i,j,1)],ivory+'44',1.45);
          ctx.setLineDash([]);
        }
      }
      if (k===0 || k===1) {
        path(layer,gold,3.2,k===1?'#ffce8055':'#ffa46131');
        if (k===1) {
          for (let i=0; i<4; i++) {
            const a=layer[i], b=layer[(i+1)%4];
            path([a,b,[b[0]-24,b[1]+119],[a[0]-24,a[1]+119]],gold,2.4,i===1?'#e9975566':'#e9975525');
          }
        }
      }
      for (let i=-5; i<=6; ++i) for (let j=-5; j<=6; ++j) {
        const at=p(i,j,k);
        const active=[i,j,k].every(n=> n===0 || n===1);
        const r=active ? 10 : k===0 ? 7 : 5.5;
        if (!active) ctx.globalAlpha = k===0 ? .68 : .37;
        dot(at,r,active ? gold : k===0 ? ivory : '#d4a4a9',plum,2);
        ctx.globalAlpha=1;
        if (active) dot(at,3.4,plum);
      }
    }
    const vertex=p(0,0,1), target=[vertex[0]-75,vertex[1]+14];
    ctx.setLineDash([5,5]);
    path([vertex,target],ivory,3.2);
    ctx.setLineDash([]);
    dot(target,25,plum,ivory,1.7);
    dot(target,13,gold,ivory,3);
    for (let i=0; i<4; i++) {
      const a=tau*i/4;
      path([17,36].map(r=>[target[0]+cos(a)*r,target[1]+sin(a)*r]),ivory,2.4);
    }
  }

  function chip() {
    ctx.translate(0,66);
    const point = (x,y,z) => [x*231-y*209,x*92+y*112+z];
    for (let i=-5; i<=5; ++i) for (const sign of [-1,1]) {
      const a=i/6;
      for (const [x,y] of [[sign,a],[a,sign]]) {
        const outer=(s) => point(Math.abs(x)===1 ? s*x : x, Math.abs(y)===1 ? s*y : y,94);
        path([outer(1),outer(1.24)],brown,12);
        path([outer(1.24),outer(1.45)],brown,5);
        dot(outer(1.45),9,brown);
      }
    }
    function plate(size,z,depth,color) {
      const top=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>point(size*a,size*b,z));
      const bottom=top.map(([x,y])=>[x,y+depth]);
      for (const i of [1,2]) path([top[i],top[i+1],bottom[i+1],bottom[i]],brown,6,i===1 ? '#ce8458':brown);
      path(top,brown,6,color);
    }
    plate(1,44,63,'#e9bc7d');
    plate(.9,-12,39,ivory);
    plate(.67,-97,47,rose);
    for (let i=-2; i<=2; ++i) {
      path([point(.2*i,-.52,-97),point(.2*i,.52,-97)],ivory,4);
      path([point(-.52,.2*i,-97),point(.52,.2*i,-97)],ivory,4);
    }
  }

  const plates = {'open-questions':trefoil, 'symmetric-cryptanalysis':states,
    'asymmetric-cryptanalysis':lattice, implementation:chip};
  plates[name]();
  const output = document.createElement('canvas');
  output.width = 1200;
  output.height = 800;
  const exportContext = output.getContext('2d');
  exportContext.imageSmoothingQuality = 'high';
  exportContext.drawImage(canvas, 0, 0, output.width, output.height);
  return output.toDataURL('image/webp', .92).split(',')[1];
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const name of ['open-questions','symmetric-cryptanalysis','asymmetric-cryptanalysis','implementation']) {
    const bytes = Buffer.from(await page.evaluate(drawPlate,name), 'base64');
    writeFileSync(new URL('../src/assets/home/' + name + '.webp',import.meta.url), bytes);
  }
} finally {
  await browser.close();
}
