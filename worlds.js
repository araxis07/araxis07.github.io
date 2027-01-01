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
    // Keep a clear flight path between the introduction and the lookout.
    // Position it in the visible sky even in immersive and portrait crops.
    const compact = width <= 760;
    const size = Math.min(compact ? 9.1 : 7.85, width / scale / 92, height / scale / 58);
    const left = (width * (compact ? .01 : .435) - offsetX) / scale + 24*size;
    const right = (width - offsetX) / scale - 24*size;
    const center = Math.min(right - 40, Math.max(1085, left + 84));
    flight = {
      cx: center,
      rx: Math.max(0,Math.min(150,center-left,right-center)),
      cy: Math.max(244, (height*.24 - offsetY) / scale + size*5),
      size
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
    const count = fire ? 56 : 32;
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

  // A small articulated sky dragon. Coordinates are forward, up, and span.
  // Project both wings, the tail and the hull from a single banked pose.
  let flight, spell;
  const plate = ['#383345','#100e18','#080711'];
  const black = ['#262539','#090910','#04040a'];
  const gold = ['#fff1af','#f1a242','#8e4829'];
  const teal = ['#bbfff4','#47cfca','#14788b'];
  const horn = ['#ffe1a3','#c68a4b','#744030'];
  const wing = ['#322e48','#181528','#0d0b1c'];
  const frost = ['#9789b7','#534767','#322737'];
  const model = document.createElement('canvas');
  model.width = 256;
  model.height = 224;
  const ink = model.getContext('2d');
  let flightStart = 0;
  function dragon() {
    const t = time - flightStart;
    const turn = t * .34;
    const flap = t * 3.75 + .18;
    const yaw = Math.atan2(-.49*Math.sin(turn), Math.cos(turn)) + .38;
    const pitch = .05 * Math.cos(2*turn) - .04 * Math.sin(flap);
    const roll = .22 * Math.sin(turn);
    const depth = .5 + .5*Math.cos(turn);
    const zoom = flight.size * (.82 + .18*depth);
    const x = flight.cx + Math.sin(turn) * flight.rx;
    const y = flight.cy - 20*Math.sin(2*turn) + 4*Math.cos(flap-.55);
    const cy=Math.cos(yaw), sy=Math.sin(yaw);
    const cr=Math.cos(roll), sr=Math.sin(roll);
    const cp=Math.cos(pitch), sp=Math.sin(pitch);
    const faces=[];
    function point(a,b,c) {
      const high=b*cr-c*sr, span=c*cr+b*sr;
      const f=a*cp-high*sp, up=high*cp+a*sp;
      const right=f*cy-span*sy, front=span*cy+f*sy;
      return [128+right*4.5,112+(-up*.975+front*.22)*4.5,front*.975+up*.22];
    }
    function face(a,b,c,d,color) {
      faces.push([a,b,c,d,color,a[2]+b[2]+c[2]+d[2]]);
    }
    // Draw only the three visible planes of each block.
    function block(a,b,c,w,h,l,paint) {
      const i=w/2, j=h/2, k=l/2;
      const v=[];
      for(let n=0;n<8;n++) v.push(point(a+(n&1?i:-i),b+(n&2?j:-j),c+(n&4?k:-k)));
      const px=v[1][2]>v[0][2]?1:0, py=v[2][2]>v[0][2]?2:0, pz=v[4][2]>v[0][2]?4:0;
      face(v[px],v[px+2],v[px+6],v[px+4],paint[2]);
      face(v[py],v[py+1],v[py+5],v[py+4],paint[py?0:2]);
      face(v[pz],v[pz+1],v[pz+3],v[pz+2],paint[1]);
    }

    // Tapered tail with a paired, amber-tipped fin. The wave trails the torso.
    let tip;
    for(let i=0;i<13;i++) {
      const r=3.8-i*.215;
      const a=-4.2-1.5*i, b=.36*i+1.9*Math.sin(t*1.9-i*.42)*i/12;
      const c=2.6*Math.sin(t*1.35-i*.36)*i/12;
      block(a,b,c,1.96,r,r,i%2?black:plate);
      if (i<9 && !(i%2)) block(a-.45,b+r/2+.32,c,1.1,1.12,1.1,plate);
      if(i===8 || i===10) block(a-.6,b,c,.5,r+.1,r+.1,teal);
      tip=[a,b,c];
    }
    for(const side of [-1,1]) {
      for(let i=0;i<3;i++) block(tip[0]-i,tip[1]+side*(.65+i*.48),tip[2]+side*i*.72,1.6,1.14,1.2,i===2?gold:plate);
    }

    block(-2,-.15,0,6.6,4.7,4.9,black);
    block(1,.2,0,6,5.35,5.15,plate);
    block(1,-1.9,0,5.9,1.95,3.85,black);
    for(let i=0;i<5;i++) block(-4+i*1.75,2.3+i*.21,0,1.22,1.95,1.4,i===4?teal:plate);
    for(let i=0;i<4;i++) {
      const r=3.85-i*.32;
      block(4+i*1.6,.7+i*.68,0,2.14,r,r,black);
      block(3.52+i*1.6,2.64+i*.61,0,.85,1.3,.85,plate);
    }
    block(10.65,3.05,0,4.6,4.8,4.9,black);
    block(14,2.5,0,3.7,2.37,3.9,plate);
    block(13.3,.98,0,4.4,.78,3.4,black);
    for (const side of [-1,1]) {
      // Swept antlers, cheek blades, eyes and fangs.
      for(let i=0;i<4;i++) {
        block(9.1-i*.96,5.52+i*.52,(1.75+i*.37)*side,1.46,1.35-i*.17,1.1,i<2?plate:horn);
      }
      block(7.63,7,side*2.4,.82,1.6,.8,horn);
      block(8.76,3.8,side*2.5,3.5,.86,.55,teal);
      block(11.83,3.6,side*2.48,1.6,.85,.3,gold);
      block(11.3,4.37,side*2.4,2.68,.66,.8,plate);
      block(14.9,1.14,side*1.5,.62,1.1,.58,horn);
      block(15,3.63,side*1.35,.74,.38,.55,black);
      for (const hip of [-3.1,2.5]) {
        const drift=.4*Math.sin(flap+hip);
        block(hip,-1.65,side*2.2,1.95,3.36,1.85,plate);
        block(hip-.84,-3.34+drift,side*2.4,2.65,1.4,1.37,black);
        block(hip-1.83,-3.89+drift,side*2.45,.96,1.43,1.26,plate);
        block(hip-1.54,-4.62+drift,side*2.52,1.1,.53,.92,horn);
      }

      // The outer flight feathers flex later than the shoulders. Each rib
      // joins the preceding one, so the silhouette stays closed while banking.
      let elevation=1.7, span=1.75, prev;
      for(let i=0;i<=15;i++) {
        const sweep=i/15;
        const angle=.25+.72*Math.cos(flap-sweep*1.05)+(i<6?.22:-.16);
        if(i>0) {elevation+=1.36*Math.sin(angle);span+=1.36*Math.cos(angle);}
        const leading=i<6?2.4+i*.26:3.96-(i-6)*1.28;
        const chord=i<6?7.1+i*.58:10.65-(i-6)*.98+(i%3===0?1.15:0);
        const rib = (offset,h) => point(leading-offset,elevation+h,span*side);
        const next = [rib(0,.6),rib(.98,.18),rib(1.7,0),rib(chord*.72,-1.1),rib(chord,-1.62+.28*Math.sin(flap-1))];
        if(prev) {
          const colors=[i===6?gold[0]:frost[1], i<12?plate[0]:teal[1],
            i%4===0?black[1]:wing[side===1?1:0],i%3===1?plate[0]:black[1]];
          for(let j=0;j<4;j++) face(prev[j],next[j],next[j+1],prev[j+1],colors[j]);
        }
        prev=next;
        block(leading,elevation+.54,span*side,1.33,1.18,1.65,i===15?gold:black);
        if(i===6) block(leading+.58,elevation+1.16,span*side,1.21,1.65,.93,horn);
      }
    }
    ink.clearRect(0,0,model.width,model.height);
    faces.sort((a,b)=>a[5]-b[5]);
    ink.lineWidth=.8;
    for (const [a,b,c,d,color] of faces) {
      ink.fillStyle=ink.strokeStyle=color;
      ink.beginPath();
      ink.moveTo(a[0],a[1]);ink.lineTo(b[0],b[1]);ink.lineTo(c[0],c[1]);ink.lineTo(d[0],d[1]);
      ink.closePath();ink.fill();ink.stroke();
    }
    context.save();
    context.globalAlpha=1;
    context.imageSmoothingEnabled=false;
    context.translate(x,y);
    context.scale(zoom/4.5,zoom/4.5);
    context.drawImage(model,-128,-112);
    context.restore();
    if (!spell) return;
    if (!spell.origin) {
      const mouth=point(16,2,0);
      spell.origin={x:x+(mouth[0]-128)*zoom/4.5,y:y+(mouth[1]-112)*zoom/4.5};
    }
    const age = time - spell.start;
    if (age > .55) {
      burst = { x: spell.x, y: spell.y, start: time };
      spell = null;
      return;
    }
    // Tapping the night sky sends a short trail of starlight to that point.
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
  }

  function draw() {
    if (!canvas.width || !canvas.height) return;
    context.clearRect(0, 0, artWidth, artHeight);
    if (world === 'overworld') meadow();
    if (world === 'nether') lava();
    if (world === 'end') night();
    atmosphere();
    if (world === 'end') dragon();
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
    if (!visible || document.hidden || root.dataset.motion === 'paused' || root.classList.contains('dialog-open')) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function transition() {
    world = root.dataset.world;
    palette = palettes[world];
    flightStart = time;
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
  paintTerrain();
  fitScene();
})();
