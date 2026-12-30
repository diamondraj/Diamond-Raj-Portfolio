/* A gently folding sheet of light. All coordinates are projected into the
   canvas in CSS pixels, so it works without a GPU or an external library. */
(() => {
  const surface = document.querySelector('#field');
  const sky = document.querySelector('#sky');
  if (!sky || !surface) return;
  const ctx = surface.getContext('2d');
  const stars = sky.getContext('2d');
  if (!ctx || !stars) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = {x:0, y:0, dx:0, dy:0};
  const tau = Math.PI * 2;
  let width, height, dpr, mobile, visible = true, t = 0, last = 0, frame;
  let ink, dust = [], flashes = [];
  function random(seed) {
    return () => {
      seed = (Math.imul(1664525,seed)+1013904223)>>>0;
      return seed / 4294967296;
    };
  }
  function light(context,x,y,r,color) {
    const gradient = context.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,'transparent');
    context.fillStyle = gradient;
    context.fillRect(x-r,y-r,r*2,r*2);
  }
  function makeSky() {
    const rand = random(3717);
    flashes = [];
    dust = [];
    stars.clearRect(0,0,width,height);
    for (let n = 0; n < Math.min(2200,width*height/940); n++) {
      const x = rand()*width, y = rand()*height;
      const r = .23 + Math.pow(rand(), 4) * .96;
      const f = r * (.14+rand()*.68);
      const alpha = f * (1 - Math.pow(y/height,3));
      stars.fillStyle = 'rgba(165,194,255,' + alpha + ')';
      stars.beginPath();
      stars.arc(x,y,r,0,tau);
      stars.fill();
      if (r > .94 && rand() > .6) {
        flashes.push({x,y,a:alpha,p:rand()*tau});
        light(stars,x,y,6*r,'rgba(68,121,255,' + (alpha*.7) + ')');
      }
    }
    for (let i=0; i < (mobile ? 1050 : 2650); i++) {
      const u = rand();
      const offset = (rand()+rand()+rand()-1.5)*(.08+rand()*.16);
      dust.push({u,v:rand()*.52,o:offset,r:.38+rand()**4*1.15,p:rand()*tau});
    }
  }
  function resize() {
    const w = surface.clientWidth, h = surface.clientHeight;
    if (!w || !h || (width === w && height === h)) return;
    width = w; height = h; mobile = width < 660;
    dpr = Math.min(window.devicePixelRatio||1,2,Math.sqrt(4000000/(width*height)));
    [stars,ctx].forEach(c=>{
      c.canvas.width = Math.round(width*dpr);
      c.canvas.height = Math.round(height*dpr);
      c.setTransform(dpr,0,0,dpr,0,0);
    });
    ink = ctx.createLinearGradient(0,0,width,0);
    ink.addColorStop(0, '#6079ff');
    ink.addColorStop(.19, '#6bafff');
    ink.addColorStop(.42, '#526fff');
    ink.addColorStop(.56, '#7b78ff');
    ink.addColorStop(.77, '#b493ff');
    ink.addColorStop(1, '#674bff');
    makeSky();
    draw();
  }
  function sheet(u,v,time) {
    const x = u*2-1;
    const side = x*x;
    const phase = time*.32;
    const z = v*6.65;
    const swell = Math.sin(4.43*x+z+phase+.64*Math.cos(2.2*x-phase))*.52 +
      Math.sin( -5.5*x + .79*z - phase*.81 + 1.84)*.38 +
      Math.cos(9.5*x + z*1.34 - phase*.52)*.15;
    const roll = .45*Math.sin(3.4*x - .11*z - phase*.71) + .55*Math.cos(7.3*x + .91*z + phase*.68);
    const wave = swell * (.054+.108*side+.084*v) + roll * (.02+.038*v);
    const y = .694 - .141*side + .195*v + .265*v**3 + wave +
      .017*Math.sin(13*u - z*1.27 + phase*1.32) +
      .019*pointer.y + .026*pointer.x*x;
    return height*(mobile ? .73 + (y-.73)*.68 : y);
  }
  function draw() {
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation = 'lighter';
    for (const f of flashes) {
      const k = .5+.5*Math.cos(f.p + t*1.03);
      ctx.globalAlpha = f.a*(.25+.75*k);
      ctx.fillStyle = '#edf4ff';
      ctx.fillRect(f.x-1, f.y-1, 2, 2);
      if (f.p < 1.7) {
        ctx.globalAlpha *= .56;
        ctx.fillRect(f.x-4, f.y-.36, 8, .72);
        ctx.fillRect(f.x-.36, f.y-4, .72, 8);
      }
    }
    // A soft band of light below the individual points.
    for(let i=0; i<18; i++) {
      const u = i/17;
      ctx.globalAlpha = .15;
      const color = i<8 ? 'rgba(40,87,240,.68)' : 'rgba(89,54,238,.66)';
      light(ctx,u*width,sheet(u,.25,t),Math.min(width*.24,height*.2),color);
    }
    const rows = mobile ? 89 : 121;
    const dx = Math.max(mobile ? 3.05 : 3.9, width/425);
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    for (let j=0; j<rows; j++) {
      const v = j/(rows-1);
      const step = dx*(.69 + 1.95*v*v);
      const offset = (width/2 + (6*Math.sin(t*.22+v*4)+pointer.x*11)*v)%step;
      const radius = (mobile ? .71 : .86) * (.74+v*1.94);
      const fade = Math.min(1,(1-v)*2.5) * Math.min(1,.07+v*8);
      const alpha = (.42+.21*Math.sin(v*4.83+.17)+.09*Math.cos(22*v+.5*t)) * fade;
      ctx.beginPath();
      let x = offset-step;
      let y = sheet(x/width,v,t);
      ctx.moveTo(x,y);
      const connect = j%3 === 0 && v<.79;
      if (connect) {
        for (;x<width+step;x+=step*2) ctx.lineTo(x,sheet(x/width,v,t));
        ctx.globalAlpha = (.09+.06*Math.cos(18*v)) * fade;
        ctx.lineWidth = .75;
        ctx.stroke();
      }
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (x=offset-step; x<width+step; x+=step) {
        const u = x/width;
        y = sheet(u,v,t);
        if (y > height + 3) continue;
        const k = .9+.22*Math.sin(24*u + 9*v - t*.49);
        const r = radius*k;
        ctx.rect(x-r*.5,y-r*.5,r,r);
      }
      ctx.fill();
    }
    for (const p of dust) {
      const u = p.u + .006*Math.sin(p.p+.21*t);
      const y = sheet(u,p.v,t) + height*p.o + 3*Math.sin(.44*t+p.p);
      const r = p.r;
      ctx.globalAlpha = (.24+.55*(.5+.5*Math.sin(p.p+t*.75)))*Math.min(1,r);
      ctx.fillRect(width*u,y,r,r);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  function paint(stamp) {
    if (!visible || document.hidden || reduced.matches) return;
    if (!last || stamp-last >= (mobile? 40:32)) {
      t += last ? Math.min(.08,(stamp-last)/1000) : 0;
      last = stamp;
      pointer.x += .05*(pointer.dx-pointer.x);
      pointer.y += .05*(pointer.dy-pointer.y);
      draw();
    }
    frame = requestAnimationFrame(paint);
  }
  function resume() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(paint);
  }
  const hero = surface.parentElement;
  hero.addEventListener('pointermove',e=>{
    if (e.pointerType !== 'mouse') return;
    pointer.dx = e.clientX / width - .5;
    pointer.dy = (e.clientY - hero.getBoundingClientRect().top) / height - .5;
  }, {passive:true});
  hero.addEventListener('pointerleave',()=>{pointer.dx=0;pointer.dy=0});
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',resume);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(hero);
  new ResizeObserver(resize).observe(hero);
  resize();
  resume();
})();
