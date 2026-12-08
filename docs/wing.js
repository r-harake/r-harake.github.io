(() => {
  const profile = [[0.0,-0.0,0.0],[0.0006,-0.00317,0.00323],[0.00241,-0.00658,0.00642],[0.00541,-0.00957,0.00945],[0.00961,-0.01273,0.01269],[0.01498,-0.0158,0.01579],[0.02153,-0.0188,0.01875],[0.02923,-0.0218,0.02163],[0.03806,-0.02472,0.02445],[0.04801,-0.02761,0.02726],[0.05904,-0.03042,0.03004],[0.07114,-0.03315,0.0328],[0.08427,-0.03584,0.03552],[0.0984,-0.03844,0.03817],[0.11349,-0.04094,0.04073],[0.12952,-0.04333,0.04321],[0.14645,-0.04561,0.04558],[0.16422,-0.04775,0.04778],[0.1828,-0.04977,0.04987],[0.20215,-0.05167,0.05187],[0.22221,-0.0534,0.05377],[0.24295,-0.05498,0.05556],[0.2643,-0.05638,0.05713],[0.28622,-0.05753,0.05848],[0.30866,-0.05843,0.05967],[0.33156,-0.059,0.0607],[0.35486,-0.05919,0.06155],[0.37851,-0.05893,0.0622],[0.40245,-0.05817,0.06263],[0.42663,-0.05689,0.06285],[0.45099,-0.05515,0.06286],[0.47547,-0.05297,0.06261],[0.5,-0.05044,0.06212],[0.52453,-0.04761,0.06135],[0.54901,-0.04452,0.0603],[0.57336,-0.04127,0.05895],[0.59754,-0.03791,0.05733],[0.62149,-0.03463,0.05547],[0.64514,-0.0311,0.05339],[0.66845,-0.0277,0.05112],[0.69134,-0.02438,0.04857],[0.71378,-0.02118,0.04612],[0.7357,-0.01812,0.04338],[0.75705,-0.01524,0.04075],[0.77778,-0.01256,0.03795],[0.79785,-0.01013,0.03514],[0.8172,-0.00792,0.03231],[0.83578,-0.00594,0.02948],[0.85355,-0.00422,0.0267],[0.87048,-0.00273,0.02397],[0.88651,-0.00149,0.02131],[0.9016,-0.00049,0.01874],[0.91574,0.00027,0.01627],[0.92886,0.00081,0.01393],[0.94096,0.00113,0.0117],[0.952,0.00125,0.00964],[0.96194,0.00125,0.00775],[0.97077,0.00113,0.00606],[0.97847,0.00094,0.00455],[0.98502,0.00071,0.00326],[0.99039,0.00048,0.00218],[0.99459,0.00026,0.00132],[0.99759,9e-05,0.00069],[0.9994,-1e-05,0.0003],[1.0,-0.0,0.0]];
  const figure = document.querySelector('.aero-demo');
  if (!figure) return;
  const $ = id => figure.querySelector(id);
  const canvas = $('#aero-field'), ctx = canvas.getContext('2d');
  if (!ctx || typeof Path2D === 'undefined') return;
  const speedInput = $('#aero-mach'), angleInput = $('#aero-alpha'), quantity = $('#aero-quantity');
  const motion = $('#aero-motion'), status = $('#aero-result');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const speeds = [0, .3, .6, .729, .88, .96, 1, 1.1, 1.2, 1.5];
  // Each pair is the left edge of its computed view and the bow-shock crossing in chord lengths.
  const views = {"-2":[[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-1.88,-1.6388],[-0.65,-0.4077],[-0.36,-0.062]],"0":[[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-1.79,-1.5528],[-0.63,-0.3857],[-0.36,-0.06]],"2.31":[[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-1.84,-1.6008],[-0.64,-0.3977],[-0.36,-0.062]],"5":[[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-2.05,-1.8106],[-0.7,-0.4577],[-0.36,-0.066]],"8":[[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-0.36,null],[-2.44,-2.1964],[-0.81,-0.5696],[-0.36,-0.0799]]};
  const W = 432, H = 216, right = 1.52;
  const flightColors = [[30,53,84],[48,117,154],[121,199,181],[245,204,135],[219,130,98],[162,70,95]];
  const pressureColors = [[39,38,108],[56,87,165],[45,150,188],[81,200,179],[166,219,167],[244,211,133],[220,118,88]];
  const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
  const mix = (a,b,t) => a+(b-a)*t;
  const imageCache = new Map();
  const buffer = document.createElement('canvas');
  buffer.width=W*2; buffer.height=H;
  const reader = buffer.getContext('2d',{willReadFrequently:true});
  const field = document.createElement('canvas');
  field.width=W; field.height=H;
  const raster = field.getContext('2d');
  const smokeColors = ['rgba(245,254,248,0)','rgba(245,254,248,.43)','rgba(255,255,248,.91)'];
  const smokePeriod=.72, smokeLength=.42;
  let angle=2.31, mach=0, speedIndex=3, cosine=1, sine=0, shock=null, left=-.36, span=right-left;
  let width=1, height=1, data, smokePaths=[], revision=0, ready=false;
  let playing=!reduced.matches, visible=true, request=0, clock=0, last=0;

  function loadAngle(value) {
    if (!imageCache.has(value)) {
      const image = new Image();
      const source = $('#aero-solutions').content.querySelector('[data-angle="'+value+'"]');
      image.src = source.getAttribute('src');
      imageCache.set(value, image.decode().then(()=>image).catch(error=>{
        imageCache.delete(value);
        throw error;
      }));
    }
    return imageCache.get(value);
  }

  function topEdge() { return .016+span/4; }
  function screen(x,y) { return [(x-left)/span*width,(topEdge()-y)/span*2*height]; }
  function screenBody(x,y) { return screen(x*cosine+y*sine,-x*sine+y*cosine); }
  const heights = Array.from({length:1025},(_,i)=>{
    const x=i/1024;
    let j=1;
    while(j<profile.length-1 && profile[j][0]<x) j++;
    const a=profile[j-1],b=profile[j],t=(x-a[0])/(b[0]-a[0]);
    return [mix(a[1],b[1],t),mix(a[2],b[2],t)];
  });
  function solid(x,y) {
    const bodyX=x*cosine-y*sine,bodyY=x*sine+y*cosine;
    if (bodyX<0 || bodyX>1) return false;
    const h=heights[Math.round(bodyX*1024)];
    return bodyY>=h[0] && bodyY<=h[1];
  }
  function velocity(x,y) {
    const col=clamp((x-left)/span*(W-1),0,W-1.001);
    const row=clamp((topEdge()-y)/span*2*(H-1),0,H-1.001);
    const i=Math.floor(col), j=Math.floor(row), k=(j*2*W+W+i)*4, next=k+8*W;
    function channel(ch) {
      return mix(mix(data[k+ch],data[k+4+ch],col-i),mix(data[next+ch],data[next+4+ch],col-i),row-j)/255;
    }
    return [channel(0)*3-.5,channel(1)*2-1];
  }
  function trace(x,y) {
    const points=[], guide=new Path2D();
    const step=span/215;
    let time=0;
    for(let i=0;i<400 && x<right+step && !solid(x,y);i++){
      points.push({x,y,time});
      if (i===0) guide.moveTo(x,y); else guide.lineTo(x,y);
      const [u,v]=velocity(x,y), speed=Math.hypot(u,v);
      if (speed<.02) break;
      const mx=x+.5*step*u/speed,my=y+.5*step*v/speed;
      if (solid(mx,my)) break;
      const [um,vm]=velocity(mx,my), midSpeed=Math.hypot(um,vm);
      if (midSpeed<.02) break;
      const dt=step/midSpeed;
      x+=dt*um; y+=dt*vm; time+=dt;
    }
    return {points,guide,duration:points.length ? points[points.length-1].time : 0};
  }
  function sampleTrail(points, time) {
    let lo = 0, hi = points.length-1;
    while (hi-lo > 1) {
      const mid = Math.floor((lo+hi)/2);
      if (points[mid].time <= time) lo = mid;
      else hi = mid;
    }
    const a = points[lo], b = points[hi];
    const fraction = (time-a.time)/(b.time-a.time);
    return {x:mix(a.x,b.x,fraction), y:mix(a.y,b.y,fraction), next:hi};
  }
  function drawTrail(path, headTime, length, colors) {
    const start = Math.max(0, headTime-length), end = Math.min(headTime, path.duration);
    if (end-start < .0001) return;
    const tail = sampleTrail(path.points,start), head = sampleTrail(path.points,end);
    const fade = ctx.createLinearGradient(tail.x,tail.y,head.x,head.y);
    fade.addColorStop(0,colors[0]);
    fade.addColorStop(.62,colors[1]);
    fade.addColorStop(1,colors[2]);
    ctx.strokeStyle = fade;
    ctx.beginPath(); ctx.moveTo(tail.x,tail.y);
    for(let i=tail.next;i<head.next;i++) ctx.lineTo(path.points[i].x,path.points[i].y);
    ctx.lineTo(head.x,head.y); ctx.stroke();
  }
  function paint() {
    ctx.drawImage(field,0,0,width,height);
    if (mach) {
      const sx=width/span, sy=2*height/span;
      ctx.save();
      ctx.transform(sx,0,0,-sy,-left*sx,topEdge()*sy);
      ctx.lineJoin='round'; ctx.lineCap='round';
      ctx.lineWidth=.8/sx; ctx.strokeStyle='rgba(28,68,75,.20)';
      for(const path of smokePaths) ctx.stroke(path.guide);
      ctx.lineWidth=1.65/sx;
      smokePaths.forEach((path,lane)=>{
        const offset=lane*.381966+.16*Math.sin(lane*2.4);
        const phase=(clock+offset*smokePeriod)%smokePeriod;
        for(let head=phase;head<path.duration+smokeLength;head+=smokePeriod) drawTrail(path,head,smokeLength,smokeColors);
      });
      ctx.restore();
    }
    ctx.beginPath();
    profile.forEach(([x,,upper],i)=>{
      const p=screenBody(x,upper);
      if (!i) ctx.moveTo(...p); else ctx.lineTo(...p);
    });
    for (let i=profile.length-1;i>=0;i--) ctx.lineTo(...screenBody(profile[i][0],profile[i][1]));
    ctx.closePath(); ctx.fillStyle='#efeee4'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle='#263c41'; ctx.stroke();
    if (shock!==null) {
      const [x,y]=screen(shock,0);
      ctx.font='600 '+clamp(width/48,12,16)+'px system-ui,sans-serif';
      const labelWidth=ctx.measureText('Bow shock').width+14;
      const labelX=clamp(x-labelWidth*.8,6,width-labelWidth-6), labelY=height*.18;
      ctx.beginPath();ctx.moveTo(labelX+labelWidth*.55,labelY+22);ctx.lineTo(x,y);
      ctx.strokeStyle='#193942';ctx.lineWidth=1.2;ctx.stroke();
      ctx.fillStyle='#17333b';ctx.fillRect(labelX,labelY,labelWidth,22);
      ctx.fillStyle='#fffaf0';ctx.fillText('Bow shock',labelX+7,labelY+16);
      ctx.beginPath();ctx.arc(x,y,2.5,0,2*Math.PI);ctx.fillStyle='#17333b';ctx.fill();
    }
  }
  function schedule() {
    if (ready && !request && visible && !document.hidden) request=requestAnimationFrame(frame);
  }
  function frame(now) {
    request=0;
    if (!visible || document.hidden) return;
    if (playing && mach) {
      clock+=Math.min(.05,(now-(last||now))/1000)*.5*mach/.729;
      last=now;
    }
    paint();
    if (playing && mach) schedule();
  }
  function resize() {
    const box=canvas.parentElement.getBoundingClientRect();
    width=box.width; height=box.height;
    const ratio=Math.min(2,devicePixelRatio||1);
    canvas.width=Math.max(1,Math.round(width*ratio)); canvas.height=Math.max(1,Math.round(height*ratio));
    ctx.setTransform(ratio,0,0,ratio,0,0); schedule();
  }
  function updateColors() {
    const pressure=quantity.value==='pressure';
    const colors=pressure ? pressureColors : flightColors;
    const palette=Array.from({length:256},(_,i)=>{
      const pos=i/255*(colors.length-1), j=Math.min(colors.length-2,Math.floor(pos));
      return colors[j].map((c,k)=>mix(c,colors[j+1][k],pos-j));
    });
    const image=raster.createImageData(W,H);
    for(let row=0;row<H;row++) for(let col=0;col<W;col++){
      const n=(row*W+col)*4;
      const rgb=mach ? palette[data[(row*W*2+col)*4+(pressure?1:0)]] : (pressure?[104,132,133]:colors[0]);
      image.data[n]=rgb[0]; image.data[n+1]=rgb[1];image.data[n+2]=rgb[2];image.data[n+3]=255;
    }
    raster.putImageData(image,0,0);
    $('#aero-scale-name').textContent=pressure?'Pressure coefficient (Cₚ)':'Local air speed · Mach number';
    $('.aero-ramp').style.background='linear-gradient(to right,'+colors.map(c=>'rgb('+c.join(',')+')').join(',')+')';
    const ticks=pressure?['≤ −2','−1','0','+1','≥ +2']:['0','0.5','1','1.5','2','≥ 2.5'];
    $('.aero-ticks').replaceChildren(...ticks.map(t=>{const s=document.createElement('span');s.textContent=t;return s;}));
    $('.aero-scale').hidden=pressure && !mach;
    schedule();
  }
  function motionLabel() {
    motion.disabled=!mach;
    motion.textContent=!mach?'Still air':playing?'Pause flow':'Play flow';
  }
  async function selectCase() {
    const ticket=++revision, nextAngle=Number(angleInput.value), index=Number(speedInput.value);
    try {
      if (ready && !imageCache.has(nextAngle)) status.textContent='Loading the selected flow field…';
      const atlas=await loadAngle(nextAngle);
      if (ticket!==revision) return;
      angle=nextAngle; speedIndex=index; mach=speeds[index];
      cosine=Math.cos(angle*Math.PI/180); sine=Math.sin(angle*Math.PI/180);
      [left,shock]=index ? views[String(angle)][index-1] : [-.36,null];
      span=right-left;
      if (index) {
        reader.drawImage(atlas,0,(index-1)*H,2*W,H,0,0,2*W,H);
        data=reader.getImageData(0,0,2*W,H).data;
      }
      const machLabel=mach?'Mach '+mach.toFixed(mach===.729?3:2):'Still air';
      $('#aero-mach-out').value=machLabel;
      speedInput.setAttribute('aria-valuetext',machLabel);
      const description=!mach?'The air is still.':mach<.7?'Longer smoke trails show where the air moves faster.':
          mach<1?'Air can pass the speed of sound over the wing before the incoming air does.':
          mach===1?'The incoming air is at the speed of sound. Flow around the wing has both slower and faster regions.':
          'The air slows and its pressure rises as it crosses the bow shock ahead of the nose.';
      status.textContent=description;
      canvas.setAttribute('aria-label','RAE 2822 at '+machLabel+', wing angle '+angle+' degrees. '+description);
      smokePaths=mach ? Array.from({length:18},(_,i)=>trace(left-.015*span,topEdge()-(i-.6)*span/32)) : [];
      if (!ready) {
        $('#aero-retry').hidden=true; $('#aero-fallback').hidden=true; canvas.hidden=false;
        for(const node of figure.querySelectorAll('.aero-interactive')) node.hidden=false;
        ready=true; resize();
      }
      motionLabel();updateColors();last=0;schedule();
    } catch (error) {
      if(ticket!==revision) return;
      angleInput.value=String(angle); speedInput.value=String(speedIndex);
      if(ready) status.textContent='This flow field could not load. Choose the setting again to retry.';
      else $('#aero-retry').hidden=false;
    }
  }
  speedInput.addEventListener('input',selectCase);
  angleInput.addEventListener('change',selectCase);
  quantity.addEventListener('change',updateColors);
  motion.addEventListener('click',()=>{playing=!playing;last=0;motionLabel();schedule();});
  reduced.addEventListener('change',()=>{playing=!reduced.matches;last=0;motionLabel();schedule();});
  new ResizeObserver(resize).observe(canvas.parentElement);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting; last=0; if(visible)schedule();}).observe(canvas);
  document.addEventListener('visibilitychange',()=>{last=0; if(!document.hidden)schedule();});
  $('#aero-retry').addEventListener('click',selectCase);
  const requestedMach=new URLSearchParams(location.search).get('mach');
  const requestedIndex=speeds.indexOf(Number(requestedMach));
  if (requestedMach && requestedIndex>=0) speedInput.value=String(requestedIndex);
  selectCase();
})();
