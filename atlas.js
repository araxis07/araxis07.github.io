// A small pixel atlas. Every stop is a native link, also available in the text index.
(() => {
  const panel = document.getElementById('system-map');
  const tree = panel.querySelector('.map-tree');
  const root = document.documentElement;
  const art = document.createElement('canvas');
  const g = art.getContext('2d');
  if (!g) return;
  const atlas = document.createElement('div');
  const bar = document.createElement('div');
  const hint = document.createElement('span');
  const toggle = document.createElement('button');
  atlas.className = 'atlas';
  bar.className = 'atlas-bar';
  art.setAttribute('aria-hidden','true');
  toggle.type = 'button';
  bar.append(hint, toggle);
  atlas.append(art);
  tree.before(bar, atlas);
  const order = ['siam', 'ai', 'finance', 'nexus', 'sakura', 'japan-travel', 'usa'];
  const stops = order.map(id => {
    const link = tree.querySelector('[data-case-study-open="case-study-' + id + '"]');
    const button = document.createElement('a');
    const text = document.createElement('strong');
    const name = link.querySelector('strong').textContent;
    const details = link.dataset.landmark + ' · ' + link.querySelector('small').textContent;
    button.href = '#' + link.dataset.caseStudyOpen;
    button.className = 'atlas-stop';
    button.setAttribute('aria-label', name + ', ' + details);
    button.setAttribute('aria-haspopup', 'dialog');
    text.textContent = name;
    button.append(text);
    button.addEventListener('click', e => {
      if (e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      const dialog = document.getElementById(link.dataset.caseStudyOpen);
      history.pushState({portfolioCase:dialog.id,returnHash:location.hash},'',button.hash);
      openCaseStudy(dialog,button);
    });
    for (const on of ['focus','pointerenter']) button.addEventListener(on, () => hint.textContent = details);
    for (const off of ['blur','pointerleave']) button.addEventListener(off, prompt);
    atlas.append(button);
    return button;
  });
  function prompt() {
    hint.textContent = atlas.hidden ? 'Projects by focus' : 'Choose a landmark to read its case study.';
  }
  let list = false;
  function mode() {
    const plain = root.dataset.view === 'professional';
    atlas.hidden = list || plain;
    tree.hidden = !atlas.hidden;
    toggle.hidden = plain;
    toggle.textContent = atlas.hidden ? 'Show map' : 'List view';
    prompt();
    if (panel.open && !atlas.hidden) paint();
  }
  toggle.onclick = () => { list = !list; mode(); };
  const palettes = {
    overworld: ['#164761','#2f8093','#8dc760','#548742','#9d7042','#694733','#1e6249','#59a950'],
    night: ['#141833','#394974','#508677','#315463','#58496b','#393250','#1d4250','#67aaa0'],
    nether: ['#491f28','#e86a2c','#ca6246','#773539','#572337','#30192e','#712335','#fe9938'],
    end: ['#1a1434','#6745a9','#ba90d2','#7154a0','#574979','#39285c','#354178','#87d1da']
  };
  let seed;
  const rand = n => { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return Math.floor(seed / 4294967296 * n); };
  const rect = (x,y,w,h,c) => { g.fillStyle = c; g.fillRect(Math.round(x),Math.round(y),w,h); };
  function box(x,y,w,h,c,s,top) {
    rect(x,y,w,h,c);
    rect(x+w-4,y,4,h,s);
    rect(x,y-2,w,2,top);
  }
  function pine(x,y,p,blossom=false) {
    rect(x-1,y-9,3,11,'#63352a');
    const a=blossom?'#e8879c':p[6], b=blossom?'#ffcdc4':p[7];
    for (let i=0; i<3; i++) {
      const r=(blossom?8:6)-i*2;
      rect(x-r,y-9-i*5,2*r+1,6,a);
      rect(x-r,y-10-i*5,r+2,5,b);
    }
    rect(x-1,y-22,3,4,b);
  }
  function roof(x,y,w,c,edge) {
    for(let i=0;i<5;i++)rect(x+i*2,y-2*i,w-i*4,2,i%2?edge:c);
    rect(x+8,y-9,w-16,1,'#ffdb84');
    rect(x,y+2,w,2,'#3c2638');
  }
  function windows(x,y,n) {
    for(let j=0;j<n;j++) {
      rect(x+j*7,y,4,6,'#422839');
      rect(x+j*7,y,3,4,'#ffda83');
      rect(x+j*7,y,3,1,'#fffbca');
    }
  }
  function landmark(i,p) {
    const cream='#f7dca2', dark='#332b46', white='#fbf1cf', teal='#3b7181';
    if (i===0 || i===4) {
      box(-17,-19,34,19,cream,'#ce8762',white);
      roof(-21,-21,42,i?'#38445e':'#ad3326',i?'#536b82':'#e75830');
      if(i) {
        box(-10,-32,20,8,'#f3b994','#a65c54',white);
        roof(-14,-35,28,'#38445e','#536b82');
        rect(0,-49,2,7,'#f5bd52');
      }
      windows(-13,-13,4);
      rect(-3,-11,7,11,dark);
      for(let x of [-18,14]) {rect(x,-16,5,8,'#d53025');rect(x+1,-15,2,6,'#ffa147');}
      pine(-25,2,p,!!i); pine(27,-3,p,!!i);
    } else if(i===1) {
      for(let x of [-18,8]) {
        box(x,-27,12,27,'#9795c0','#62568a',white);
        for(let t=0;t<8;t++)rect(x-2+t,-28-2*t,16-2*t,2,t%2?'#9763ec':'#633aa8');
        windows(x+3,-23,1);
        rect(x+5,-46,2,4,'#ffdf68');
      }
      box(-11,-17,22,18,'#eac693','#b57868',white);
      roof(-13,-18,26,'#56427d','#7951a5');
      rect(-4,-11,9,12,dark);
      rect(-7,-16,6,4,white);rect(0,-16,6,4,white);
      rect(-5,-12,9,1,'#ee9736');
    } else if(i===2) {
      box(-19,-23,38,24,'#554a58','#302e49',white);
      for(let x=-18;x<18;x+=10) box(x,-21,6,20,white,'#cda781',cream);
      for(let t=0;t<7;t++) rect(-23+t*3,-24-2*t,46-t*6,2,t===0?white:'#c48f40');
      rect(-4,-33,8,7,'#ffdd65');rect(-2,-32,3,4,'#fff6ba');
      for(let t=0;t<3;t++)rect(-21-t,2*t,42+t*2,2,t%2?cream:white);
    } else if(i===3) {
      for(let [x,h] of [[-20,27],[-4,42],[10,22]]) {
        box(x,-h,15,h,'#4a6187','#253655','#95d3ed');
        rect(x+7,-h-9,1,8,'#ccd4eb');rect(x+6,-h-10,3,2,'#ff907f');
        for(let t=0;t<h-6;t+=6)rect(x+2,-h+t+2,9,3,t%4?'#79eddf':'#b4beff');
      }
    } else if(i===5) {
      box(-18,-21,36,20,cream,'#ad593e',white);
      roof(-22,-22,44,'#25485d',teal);
      rect(-6,-35,12,14,white);rect(-4,-33,8,8,dark);rect(0,-32,1,5,white);rect(0,-28,3,1,white);
      rect(-27,3,53,2,dark);rect(-25,7,49,2,dark);
      box(-20,-10,40,13,'#fffafa','#98b7c9','#d65c41');
      rect(-20,-2,40,3,'#e54539');
      for(let x=-18;x<19;x+=7)rect(x,-9,5,5,teal);
      rect(-14,3,5,3,dark);rect(9,3,5,3,dark);
    } else {
      for(let x of [8,-10])for(let t=0;t<12;t++) {
        let y=-5-3*t+(x>0?6:0);
        rect(x-22+2*t,y,44-4*t,3,t>=8?white:'#8ca0ab');
        rect(x,y,22-2*t,3,t>=8?'#c0d3dc':'#576181');
      }
      pine(-21,2,p); pine(23,3,p);pine(12,6,p);
      for(let t=0;t<6;t++)rect(-12+t*2,8-t*2,24-t*4,2,t>3?'#ffdc6e':'#ee7c35');
      rect(-2,3,5,7,dark);
    }
  }
  function paint() {
    if (!panel.open || atlas.hidden || !atlas.clientWidth) return;
    const narrow = atlas.parentElement.clientWidth<690;
    atlas.classList.toggle("narrow",narrow);
    const w= narrow?208:512, h=narrow?470:264;
    art.width=w; art.height=h;
    const world = root.dataset.world;
    const p=palettes[world==='overworld' && root.dataset.sky==='night'?'night':world];
    seed=1207;
    rect(0,0,w,h,p[0]);
    for(let j=0;j<450;j++){
      g.globalAlpha=.18+rand(4)/15;
      let x=rand(w),y=rand(h);
      rect(x,y,rand(12)+2,1,p[1]);
      if(j%12===0)rect(x+2,y-2,2,1,'#f0faff');
    }
    g.globalAlpha=1;
    const coords=narrow?[[51,65],[157,65],[51,178],[157,178],[51,291],[157,291],[104,403]]:
      [[68,74],[193,74],[319,74],[444,74],[131,197],[256,197],[381,197]];
    const paths=narrow?[[0,1],[2,3],[4,5],[1,2],[3,4],[4,6],[5,6]]:[[0,1],[1,2],[2,3],[4,5],[5,6],[0,4],[1,5],[3,6]];
    for(let [a,b] of paths) {
      const [x,y]=coords[a],[end,ey]=coords[b];
      for(let k=0;k<20;k++){
        const u=k/20;
        rect(x+(end-x)*u,y+(ey-y)*u-9*Math.sin(Math.PI*u),3,2,'#ebc477');
      }
    }
    coords.forEach(([x,y],i)=>{
      const stop=stops[i];
      stop.style.left=x/w*100+'%';
      stop.style.top=(y+30)/h*100+'%';
      g.save();
      g.translate(x,y);
      for(let j=0;j<4;j++) {
        const tint=[p[5],p[4],p[3],p[2]][j];
        for(let a=-10;a<=10;a++){
          const r=44-Math.abs(a)*3;
          rect(-r,a*2+17-[0,7,13,17][j],r*2,2,tint);
        }
      }
      for(let j=0;j<73;j++){
        const a=rand(68)-34,b=rand(22)-10;
        rect(a,b+3,rand(3)+1,2,j%9===0?'#ffce63':p[3]);
      }
      if (i===1||i===3||i===2) {pine(-30,1,p);pine(29,-3,p);}
      landmark(i,p);
      g.restore();
    });
  }
  panel.addEventListener('toggle',paint);
  for (const e of ['worldchange','skychange','viewchange']) document.addEventListener(e,mode);
  new ResizeObserver(paint).observe(atlas);
  mode();
})();
