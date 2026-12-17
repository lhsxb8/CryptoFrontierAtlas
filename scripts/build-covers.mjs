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
  ctx.translate(600, 390);
  const ink = '#222e4a';

  function shape(path, fill) {
    ctx.fillStyle = fill;
    ctx.fill(typeof path === 'string' ? new Path2D(path) : path, 'evenodd');
  }

  function rectangle(x, y, width, height, radius, fill) {
    const path = new Path2D();
    path.roundRect(x, y, width, height, radius);
    shape(path, fill);
  }

  function disk(x, y, radius, fill) {
    const path = new Path2D();
    path.arc(x, y, radius, 0, 2 * Math.PI);
    shape(path, fill);
  }

  function rotated(angle, draw) {
    ctx.save();
    ctx.rotate(angle * Math.PI / 180);
    draw();
    ctx.restore();
  }

  function manuscript() {
    rotated(12, () => rectangle(-138, -174, 332, 416, 18, '#345bcb'));
    rotated(1, () => rectangle(-163, -179, 332, 402, 18, '#83adff'));
    rotated(-12, () => {
      ctx.translate(-23, -12);
      const sheet = 'M-148 -210H65L166 -109V188Q166 206 148 206H-148Q-166 206 -166 188V-192Q-166 -210 -148 -210Z';
      ctx.translate(0, 10);
      shape(sheet, '#a2bdff');
      ctx.translate(0, -10);
      shape(sheet, '#fff');
      shape('M65 -210V-109L166 -52V-109Z', '#e6efff');
      shape('M65 -210L166 -109H83Q65 -109 65 -127Z', '#afceff');
      // A drawn question mark keeps the artwork independent of system fonts.
      shape('M-86 -34C-86 -142 83 -143 83 -43C83 19 24 13 24 62H-25C-25 -9 28 -4 28 -42C28 -78 -34 -77 -34 -34Z', '#2554ca');
      disk(0, 116, 30, '#2554ca');
    });
  }

  function sharedLock() {
    // Equal, opposing arrows frame a single lock.
    for (const angle of [19, 199]) {
      rotated(angle, () => {
        shape('M-267 75A276 276 0 0 1 -153 -230L-132 -198A238 238 0 0 0 -231 65Z', '#cb8a0b');
        shape('M-66 -254L-151 -145L-199 -248Z', '#cb8a0b');
      });
    }
    ctx.scale(.9, .88);
    shape('M-105 0V-83A105 105 0 0 1 105 -83V0H47V-83A47 47 0 0 0 -47 -83V0Z', ink);
    rectangle(-152, -38, 304, 234, 36, '#ce8312');
    rectangle(-152, -56, 304, 234, 36, '#ffbd12');
    shape('M-116 -56H116Q152 -56 152 -20V-12L-152 119V-20Q-152 -56 -116 -56Z', '#ffd84d');
    disk(0, 37, 38, ink);
    shape('M-15 48H15L25 119H-25Z', ink);
  }

  function keyPair() {
    // Round and square bows remain distinct even at thumbnail size.
    rotated(-35, () => {
      for (const [square, face, edge] of [[false, '#7856dc', '#4b319d'], [true, ink, '#111b31']]) {
        rotated(square ? 180 : 0, () => {
          ctx.translate(0, -110);
          const key = new Path2D(square
            ? 'M-126 -36H239L270 -5L222 43L189 10L155 44L121 10L93 38H-126Z'
            : 'M-126 -36H240L270 -6V66H210V26H168V66H113V36H-126Z');
          const bow = new Path2D();
          if (square) bow.roundRect(-272, -98, 192, 196, 36);
          else bow.arc(-170, 0, 108, 0, 2 * Math.PI);
          bow.moveTo(-147, 0);
          bow.arc(-194, 0, 47, 0, 2 * Math.PI);
          ctx.save();
          ctx.translate(square ? 8 : -8, square ? -13 : 13);
          shape(key, edge);
          shape(bow, edge);
          ctx.restore();
          shape(key, face);
          shape(bow, face);
          shape('M-60 -36H239L261 -14H-60Z', square ? '#45557b' : '#a488ff');
        });
      }
    });
  }

  function chip() {
    ctx.translate(0, 10);
    for (const angle of [0, 90, 180, 270]) {
      rotated(angle, () => {
        for (const x of [-150, -50, 50, 150]) rectangle(x - 22, -340, 44, 116, 15, '#768399');
      });
    }
    rectangle(-252, -252, 504, 504, 54, ink);
    rectangle(-158, -158, 316, 316, 22, '#b1bdd5');
    shape('M-158 -136Q-158 -158 -136 -158H136Q158 -158 158 -136L-158 136Z', '#e3e9f5');
  }

  const plates = {
    'open-questions': manuscript,
    'symmetric-cryptanalysis': sharedLock,
    'asymmetric-cryptanalysis': keyPair,
    implementation: chip,
  };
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
