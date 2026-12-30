/* Orthographic projection of a small interactive network. Nodes are linked
   to their nearest neighbours once, outside the animation loop. */
(() => {
  const canvas = document.getElementById('globe');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nodes = [], edges = [], links = [];
  const count = 1050, tilt = .33;
  for (let i=0; i<count; i++) {
    const y = 1 - (i+.5)*2/count;
    const radius = Math.sqrt(1-y*y);
    const t = i*2.39996323;
    nodes.push([Math.cos(t)*radius,y,Math.sin(t)*radius]);
  }
  for (let i=0;i<110;i++) {
    const idx = (i*31)%count;
    const a = nodes[idx];
    for(let j=i+1;j<110;j++){
      const id2 = (j*31)%count;
      const b = nodes[id2];
      if (a[0]*b[0]+a[1]*b[1]+a[2]*b[2] > .935) edges.push([idx,id2]);
    }
  }
  for (let i=0; i<12; i++) links.push([(i*31*3)%count,((i*3+21)*31)%count]);
  const projected = nodes.map(()=>[0,0,0]);
  let yaw=.4, pitch=tilt, width, frame, last=0, visible=false, drag=null;
  const draw = () => {
    if(!width) return;
    const r = width*.375;
    const center = width*.5;
    const sy = Math.sin(yaw), cy = Math.cos(yaw), sx = Math.sin(pitch), cx = Math.cos(pitch);
    ctx.clearRect(0,0,width,width);
    for(let i=0;i<count;i++) {
      const [x,y,z] = nodes[i], f = z*cy-x*sy;
      projected[i][0] = center+r*(x*cy+z*sy);
      projected[i][1] = center+r*(y*cx-f*sx);
      projected[i][2] = f*cx+y*sx;
    }
    ctx.lineWidth = .6;
    ctx.strokeStyle='#89aaff';
    for (const [i,j] of edges) {
      const a=projected[i], b=projected[j];
      const f = (a[2]+b[2])*.5;
      ctx.globalAlpha = .075+Math.max(f,0)*.21;
      ctx.beginPath();
      ctx.moveTo(a[0],a[1]);
      ctx.lineTo(b[0],b[1]);
      ctx.stroke();
    }
    ctx.lineWidth = .95;
    for (const [i,j] of links) {
      const a=projected[i], b=projected[j];
      const f = (a[2]+b[2])*.5;
      ctx.globalAlpha = .12+Math.max(f,0)*.64;
      ctx.beginPath();
      ctx.moveTo(a[0],a[1]);
      ctx.quadraticCurveTo(center+(a[0]+b[0]-width)*.76, center+(a[1]+b[1]-width)*.76, b[0],b[1]);
      ctx.stroke();
    }
    for(let i=0;i<count;i++) {
      const [x,y,z] = projected[i];
      const big = (i%31===0 || i%47===0 || i%71===0);
      const size = (big?2.55:1.01)*Math.min(1.25,width/418)*(.84+.43*z);
      ctx.globalAlpha = .2+(.5+.5*z)*.8;
      ctx.fillStyle = big?'#dbe8ff':(i%5?'#7e99ff':'#c3b2ff');
      if(big) { ctx.shadowBlur = 11; ctx.shadowColor='#719aff'; }
      ctx.beginPath();ctx.arc(x,y,size,0,2*Math.PI);ctx.fill();
      if(big) ctx.shadowBlur=0;
    }
    ctx.globalAlpha = 1;
  };
  function tick(time){
    if (!visible || document.hidden || reduced.matches || drag) return;
    if (!last || time-last > 38) {
      if(last) yaw += .00013*Math.min(80, time-last);
      draw();
      last=time;
    }
    frame = requestAnimationFrame(tick);
  }
  function restart(){
    cancelAnimationFrame(frame);
    last=0;
    if (visible && !reduced.matches && !document.hidden && !drag) frame=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;restart()}).observe(canvas);
  new ResizeObserver(()=>{
    width=canvas.clientWidth;
    const ratio=Math.min(2,window.devicePixelRatio || 1);
    canvas.width=canvas.height=Math.round(width*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    draw();
  }).observe(canvas);
  reduced.addEventListener('change',restart);
  document.addEventListener('visibilitychange',restart);
  canvas.addEventListener('pointerdown',e=>{
    if (e.button!==0 || drag) return;
    drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
    restart();
  });
  canvas.addEventListener('pointermove',e=>{
    if (drag?.id !== e.pointerId) return;
    yaw=drag.yaw+(e.clientX-drag.x)*5/width;
    pitch=drag.pitch-(e.clientY-drag.y)*5/width;
    draw();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;restart()});
})();
