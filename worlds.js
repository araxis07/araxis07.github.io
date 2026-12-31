// A small transparent effects layer over the three locally hosted panoramas.
(() => {
  const root = document.documentElement;
  const scene = document.querySelector('.scene');
  const canvas = scene.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  const terrain = document.querySelector('.terrain');
  const landscape = document.querySelector('.landscape');
  const artWidth = 1881;
  const artHeight = 836;
  const tau = 2 * Math.PI;
  const palettes = {
    overworld: {
      soil: ['#513624', '#714932', '#895b3c', '#9e704d', '#603e2d'],
      surface: ['#408539', '#53a634', '#6cb934', '#8bd34a', '#b5e867'],
      particles: ['#fdffab', '#fdffdf', '#c7ff75', '#fbce67']
    },
    nether: {
      soil: ['#2a151a', '#481c21', '#5b2222', '#6f3024', '#361520'],
      surface: ['#952a11', '#c44012', '#ee6317', '#ff9823', '#ffcc4c'],
      particles: ['#ffb62c', '#ffeb8a', '#ff6925', '#ff4412']
    },
    end: {
      soil: ['#201536', '#31224b', '#432963', '#5a3e77', '#251838'],
      surface: ['#7859a6', '#9366c8', '#b383e8', '#d49bff', '#f9d7ff'],
      particles: ['#d6b7ff', '#ffffff', '#74f9ff', '#f49aff']
    }
  };
  let world = root.dataset.world;
  let palette = palettes[world];
  let time = 0;
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let visible = false;
  let frame;
  let last = 0;
  let burst = null;

  function paintTerrain() {
    const tile = document.createElement('canvas');
    tile.width = 144;
    tile.height = 10;
    const brush = tile.getContext('2d');
    for (let x = 0; x < tile.width; x++) {
      const grass = 2 + Math.floor(Math.random() * 3);
      for (let y = 0; y < tile.height; y++) {
        const index = Math.floor(Math.random() * 3);
        if (y === 0) brush.fillStyle = palette.surface[index + 2];
        else if (y < grass) brush.fillStyle = palette.surface[index];
        else if (y === grass) brush.fillStyle = palette.soil[0];
        else brush.fillStyle = palette.soil[index + 1];
        brush.fillRect(x, y, 1, 1);
      }
    }
    terrain.style.backgroundImage = 'url(' + tile.toDataURL() + ')';
  }
  // Match CSS background-size: cover, including the mobile and immersive crops.
  function fitScene() {
    const width = scene.clientWidth;
    const height = scene.clientHeight;
    if (!width || !height) return;
    const density = Math.min(window.devicePixelRatio, 1.5);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    const style = getComputedStyle(landscape);
    scale = Math.max(width / artWidth, height / artHeight);
    offsetX = (width - artWidth * scale) * parseFloat(style.backgroundPositionX) / 100;
    offsetY = (height - artHeight * scale) * parseFloat(style.backgroundPositionY) / 100;
    // Keep the flight to the right of the name and within the visible sky.
    const compact = window.matchMedia('(max-width: 740px)').matches;
    const minX = (width * (compact ? .06 : .44) - offsetX) / scale + 112;
    const maxX = (width - offsetX) / scale - 112;
    const left = Math.min(Math.max(minX, 880), maxX);
    const portrait = compact && height > width;
    const right = portrait ? maxX : Math.max(left, Math.min(1420, maxX));
    flight = {
      center: (left + right) / 2,
      radius: (right - left) / 2,
      height: portrait ? 142 : Math.max(204, 147 - offsetY / scale)
    };
    context.setTransform(scale * density, 0, 0, scale * density, offsetX * density, offsetY * density);
    draw();
  }
  function square(x, y, size, color, alpha = 1) {
    context.fillStyle = color;
    context.globalAlpha = alpha;
    context.fillRect(Math.round(x), Math.round(y), size, size);
  }
  function sparkle(x, y, size, color, alpha) {
    square(x, y, size, color, alpha);
    for (const direction of [-1, 1]) {
      square(x + direction * size, y, size, color, alpha * .55);
      square(x, y + direction * size, size, color, alpha * .7);
    }
  }
  const particles = Array.from({ length: 110 }, () => ({
    x: Math.random() * artWidth,
    y: Math.random() * artHeight,
    speed: 15 + Math.random() * 42,
    phase: Math.random() * tau,
    size: Math.random() * 4 + 2
  }));
  function atmosphere() {
    const fire = world === 'nether';
    const count = fire ? 110 : 62;
    for (let i = 0; i < count; i++) {
      const p = particles[i];
      const speed = fire ? p.speed * 1.7 : p.speed * .5;
      const phase = time * 1.7 + p.phase;
      const x = (p.x + Math.sin(phase * .48) * 22 + time * 13) % artWidth;
      const y = artHeight - ((p.y + time * speed) % artHeight);
      const alpha = (.5 + .45 * Math.sin(phase)) * Math.min(1, y / 120, (artHeight - y) / 90);
      const color = palette.particles[i % 4];
      if (world === 'end' && i % 3 === 0) {
        sparkle(x, y, p.size, color, alpha);
      } else {
        square(x, y, p.size, color, alpha);
        if (fire) square(x - 1, y + p.size, p.size * .65, '#ff4210', alpha * .65);
      }
    }
  }

  function water() {
    // Reflected light follows the stream as it curves down to the river.
    for (let i = 0; i < 45; i++) {
      const drop = particles[i];
      const progress = (time * (.65 + drop.speed / 105) + drop.phase) % 1;
      const x = 996 + drop.x / artWidth * 69 - progress * 33;
      const y = 464 + progress * 174;
      context.globalAlpha = .48 * Math.sin(Math.PI * progress);
      context.fillStyle = '#d4ffff';
      context.fillRect(x, y, drop.size, drop.speed * .33);
      square(975 + drop.x / artWidth * 110, 648 - 26 * progress, drop.size + 2, '#ffffff', .65 * (1 - progress));
    }
    for (let i = 0; i < 12; i++) {
      const p = particles[i];
      const glint = Math.max(0, Math.sin(time * 3 + p.phase));
      sparkle(885 + p.x * .065, 660 + p.y * .07, 3, '#eaffff', glint);
    }
  }
  function glow(x, y, r, shade, alpha) {
    const halo = context.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,shade);
    halo.addColorStop(1,'transparent');
    context.globalAlpha=alpha;
    context.fillStyle=halo;
    context.fillRect(x-r,y-r,r*2,r*2);
  }
  function skyDetails() {
    const dark=root.dataset.sky==='night';
    if (dark) {
      for (const p of particles) {
        sparkle(p.x,p.y*.36,2,'#d4eeff',.55+.4*Math.sin(time+p.phase));
      }
      glow(1170,108,120,'#a0d3fc',.65);
      for (let i=-6;i<=6;i++) {
        const r = Math.round(Math.sqrt(44-i*i));
        context.fillStyle = '#fff5cb';
        context.globalAlpha=1;
        context.fillRect(1170-r*5,108+i*5,r*10,5);
      }
      for (let i=0;i<25;i++) {
        const p=particles[i];
        const x=870+p.x*.48+Math.sin(time*.72+p.phase)*27;
        const y=435+p.y*.42+Math.cos(time+p.phase)*21;
        const intensity=.44+.4*Math.sin(p.phase+time*1.5);
        glow(x,y,17,'#ddff54',intensity);
        square(x-2,y-2,5,'#fbff9c',intensity);
      }
    }
    for (let i=0;i<5;i++) {
      const x=(410*i+time*(6+i*2))%2180-230;
      const y=46+(i%3)*61;
      context.fillStyle=dark?'#9999ee':'#fffbea';
      context.globalAlpha=dark ? .18 : .4;
      for (const [dx,dy,w,h] of [[0,0,180,13],[40,-11,106,11],[60,-20,38,9],[180,6,25,7]]) context.fillRect(Math.floor(x)+dx,y+dy,w,h);
    }
  }
  function meadow() {
    skyDetails();
    water();
    for (let i = 0; i < 18; i++) {
      const p = particles[i];
      const y = (p.y + time * p.speed) % artHeight;
      const x = 1090 + (p.x % 890) - y * .43 + Math.sin(time * 1.6 + p.phase) * 36;
      const color = i % 2 ? '#abd93a' : '#82ac22';
      const size = 5 + (i % 3);
      square(x, y, size, color, .86);
      square(x + Math.sin(time * 2 + p.phase) * size, y - size / 2, size, '#d4ea57', .78);
    }
    // A pair of butterflies with alternating wing frames around the wildflowers.
    for (let i = 0; i < 2; i++) {
      const t = time + 3 * i;
      const x = 1228 + i * 460 + Math.cos(t * .96) * 62;
      const y = 522 + i * 66 + Math.sin(t * 1.4) * 28 + Math.cos(t * 3) * 8;
      const spread = 3 + Math.round(4 * Math.abs(Math.sin(t * 12)));
      for (const side of [-1, 1]) {
        square(x + side * spread, y - spread, 7, '#fff9e1');
        square(x + side * spread, y, 5, i ? '#94eeff' : '#ffee60');
      }
      square(x + 1, y, 4, '#552d19');
    }
  }
  function lava() {
    context.save();
    context.globalCompositeOperation='screen';
    for(const [x,y,r] of [[1010,685,380],[1080,196,166],[1570,781,260]]) {
      glow(x,y,r,'#ff6b16',.27+.1*Math.sin(time*2+x));
    }
    context.restore();
    for (const [x, y, width, length] of [[1027, 119, 48, 179], [1092, 36, 30, 239], [586, 204, 18, 114], [751, 15, 26, 107], [1040, 433, 40, 156]]) {
      for (let i = 0; i < 8; i++) {
        const p = particles[i];
        const progress = (time * p.speed / 88 + p.phase) % 1;
        context.fillStyle = '#ffef66';
        context.globalAlpha = .42 * Math.sin(progress * Math.PI);
        context.fillRect(x + p.x / artWidth * width, y + progress * length, p.size, 19);
      }
    }
    for (let i = 0; i < 18; i++) {
      const p = particles[i];
      const f = (time * .65 + p.phase) % 1;
      const x = 762 + p.x * .19 + f * 37;
      const y = 706 - Math.sin(f * Math.PI) * p.speed * 1.8;
      square(x, y, p.size + 2, '#ffe583', Math.sin(Math.PI * f));
    }
  }

  // Each frame is anchored on the shoulder so the body stays level during a flap.
  const wyvern = new Image();
  const wingFrames = [0, 1, 2, 3, 2, 1, 0, 0];
  let flight;
  let spell;
  wyvern.addEventListener('load', draw);
  function prepareDragon() {
    if (root.dataset.view !== 'professional' && world === 'end' && !wyvern.src) wyvern.src = 'assets/wyvern.webp';
  }
  function dragon() {
    if (!wyvern.naturalWidth) return;
    const orbit = time * .38;
    const depth = (1 + Math.cos(orbit)) / 2;
    const facing = Math.cos(orbit) >= 0 ? 1 : -1;
    const width = (161 + depth * 63) * (flight.height < 170 ? .67 : 1);
    const x = flight.center + Math.sin(orbit) * flight.radius;
    const y = flight.height + 29 * Math.sin(orbit * 2) + 5 * Math.sin(time * 6.5);
    const pose = wingFrames[Math.floor(time * 8) % wingFrames.length];
    const row = Math.floor(pose / 2);
    const shoulder = row === 0 ? 203 : 154;
    context.save();
    context.globalAlpha = .84 + .16 * depth;
    context.translate(x, y);
    context.scale(facing * width / 320, width / 320);
    context.rotate(.09 * Math.cos(orbit * 2));
    context.drawImage(wyvern, (pose % 2) * 320, row * 316, 320, 316, -160, -shoulder, 320, 316);
    context.restore();
    if (!spell) return;
    const age = time - spell.start;
    if (age > .55) {
      burst = { x: spell.x, y: spell.y, start: time };
      spell = null;
      return;
    }
    // Tapping the night sky sends a short trail of starlight to that point.
    if (!spell.origin) spell.origin = { x: x + facing * width * .46, y: y - .06 * width };
    const start = spell.origin;
    for (let i = 0; i < 16; i++) {
      const fraction = (age - i * .011) / .55;
      if (fraction < 0) break;
      const sx = start.x + (spell.x - start.x) * fraction;
      const sy = start.y + (spell.y - start.y) * fraction - Math.sin(Math.PI * fraction) * 60;
      sparkle(sx, sy, 8 - i * .35, i < 3 ? '#fbffff' : '#50f6ff', 1 - i / 16);
    }
  }
  function night() {
    // Distant crystal islets bob independently behind the flight path.
    for(let i=0;i<3;i++){
      const x=[876,1330,1620][i], y=Math.round([206,91,230][i]+10*Math.sin(time*.7+i*2));
      const size=i===0?5:3;
      for(let k=0;k<7;k++){
        context.fillStyle=['#a694bd','#594287','#302850'][Math.min(2,k)];
        context.globalAlpha=.92;
        context.fillRect(x-(8-k)*size,y+k*size,(16-2*k)*size,size);
      }
      glow(x,y-12,55,'#a954ff',.72);
      for(let k=0;k<4;k++)square(x-4,y-k*5-6,6,'#ddacff');
      sparkle(x,y-31-7*Math.sin(time+i),4,'#ffe6ff',.8);
    }
    for (let i = 0; i < 2; i++) {
      const progress = (time * .21 + i * .47) % 1;
      if (progress > .21) continue;
      for (let step = 0; step < 19; step++) {
        const x = 1190 - i * 224 - progress * 1490 + step * 6;
        const y = 38 + progress * 720 - step * 3;
        square(x, y, 4, '#b0f7ff', (1 - step / 19) * Math.sin(Math.PI * progress / .21));
      }
    }
    dragon();
  }

  function draw() {
    if (!canvas.width || !canvas.height || root.dataset.view==='professional') return;
    context.clearRect(0, 0, artWidth, artHeight);
    if (world === 'overworld') meadow();
    if (world === 'nether') lava();
    if (world === 'end') night();
    atmosphere();
    if (burst) {
      const age = time - burst.start;
      if (age > .85) {
        burst = null;
        return;
      }
      for (let i = 0; i < 24; i++) {
        const angle = i * tau / 24;
        const radius = particles[i].speed * 5 * age;
        const x = burst.x + Math.cos(angle) * radius;
        const y = burst.y + Math.sin(angle) * radius + 170 * age * age;
        square(x, y, 10 - age * 10, palette.particles[i % 4], 1 - age);
      }
    }
  }
  let lastOffset;
  function parallax() {
    const offset = root.dataset.motion === 'paused' || root.classList.contains('scenic') ? 0 : Math.min(24,Math.max(0,scrollY*.04));
    if (offset === lastOffset) return;
    lastOffset = offset;
    // Translate the art and the effects together to keep water and lava aligned.
    for(const layer of [landscape,canvas]) layer.style.transform = offset ? 'translateY('+offset+'px)' : '';
  }
  function tick(now) {
    if (now - last >= 1000 / 30) {
      time += Math.min(.08, (now - last) / 1000);
      last = now;
      parallax();
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function updatePlayback() {
    cancelAnimationFrame(frame);
    parallax();
    if (root.dataset.view==='professional' || !visible || document.hidden || root.dataset.motion === 'paused' || root.classList.contains('dialog-open')) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function transition() {
    world = root.dataset.world;
    palette = palettes[world];
    prepareDragon();
    spell = null;
    burst = null;
    paintTerrain();
    draw();
    if (root.dataset.motion !== 'paused' && visible && scene.animate) {
      scene.classList.remove('travel');
      void scene.offsetWidth;
      scene.classList.add('travel');
      scene.animate([{ opacity: .42 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' });
    }
  }
  scene.addEventListener('click', (event) => {
    if (root.dataset.motion === 'paused') return;
    const rect = canvas.getBoundingClientRect();
    const target = {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
      start: time
    };
    if (world === 'end') spell = target;
    else burst = target;
  });
  scene.addEventListener('animationend',()=>scene.classList.remove('travel'));
  document.addEventListener('viewchange',()=>{ prepareDragon(); fitScene(); updatePlayback(); });
  document.addEventListener('skychange',draw);
  document.addEventListener('worldchange', transition);
  document.addEventListener('motionchange', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  new MutationObserver(updatePlayback).observe(root, { attributes: true, attributeFilter: ['class'] });
  new ResizeObserver(fitScene).observe(scene);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }).observe(scene);
  prepareDragon();
  paintTerrain();
  fitScene();
})();
