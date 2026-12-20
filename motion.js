(() => {
"use strict";
const SLICES = 16;

// Camera distance from the screen, as a multiple of the cylinder's radius.
// Just past the axis, so the ends come right up to the lens and swell; much
// further back and the row flattens out however tight the cylinder.
const CAMERA = 1.6;

/**
 * Cylinder radius, as a share of the hero's width, that puts the frame's
 * edge `bend` radians round the arc as seen through the camera:
 * r·sinθ · CAMERA / (CAMERA − 1 + cosθ) = width / 2, solved for r.
 */
function arc(bend        ) {
  return (CAMERA - 1 + Math.cos(bend)) / (2 * CAMERA * Math.sin(bend));
}

// A tile is never wider than this share of the hero, so a phone still
// shows its neighbours instead of one tile edge to edge.
const MAX_WIDTH = 55;

/**
 * Lays the loop on the cylinder. The radius puts the frame's edge `bend`
 * radians round the arc (see `arc`). Angles come back in degrees: `unit`
 * is the arc one tile-height spans, `limit` how far round a tile's centre
 * can go before the whole tile is off-screen, and `sweep` how far round
 * the loop's ends sit. The loop reaches past `limit`, so a tile only ever
 * wraps out of sight, and is rounded up to a whole number of tiles so the
 * gap never stretches.
 */
function measure(
  width        ,
  height        ,
  tile        ,
  aspect        ,
  gap        ,
  bend        ,
) {
  const h = Math.min(
    (tile / 100) * height,
    ((MAX_WIDTH / 100) * width) / aspect,
  );
  const radius = width * arc(bend);
  if (!(h > 0) || !(radius > 0))
    return { columns: 2, sweep: 0, unit: 0, limit: 0 };
  const deg = (rad        ) => (rad * 180) / Math.PI;
  const unit = deg(h / radius);
  const pitch = (aspect + gap / 100) * unit;
  const limit = deg(bend) + (aspect * unit) / 2;
  // Capped so a hero squeezed to a sliver can't mount thousands of tiles.
  const columns = Math.min(60, Math.max(2, Math.ceil((2 * limit) / pitch)));
  const round = (n        ) => +n.toFixed(4);
  const sweep = round((columns * pitch) / 2);
  return {
    columns,
    sweep,
    unit: round(unit),
    limit: round(Math.min(sweep, limit)),
  };
}


// Standard WGSL uniform layout, 9 groups of four 32-bit floats (144 bytes).
// vgpu's effect() supplies the fullscreen triangle. Only pixel position is needed.
const BLOOP_WGSL = `
struct OrbUniforms {
  time: f32,
  micLevel: f32,
  stateListen: f32,
  listenTimestamp: f32,
  stateThink: f32,
  thinkTimestamp: f32,
  stateSpeak: f32,
  speakTimestamp: f32,
  avgMag: vec4f,
  cumulativeAudio: vec4f,
  viewport: vec2f,
  watercolorStrength: f32,
  watercolorAnimated: f32,
  bloopColorMain: vec4f,
  bloopColorLow: vec4f,
  bloopColorMid: vec4f,
  bloopColorHigh: vec4f,
}
@group(0) @binding(0) var<uniform> ubo: OrbUniforms;

fn paper(point: vec2f) -> f32 {
  var seed = fract(point.xyx * vec3f(0.1031, 0.1099, 0.1253));
  seed += vec3f(dot(seed, seed.yzx + vec3f(33.33)));
  return fract((seed.x + seed.y) * seed.z);
}

fn wash(point: vec2f) -> f32 {
  let cell = floor(point);
  let f = fract(point);
  let m = f * f * (vec2f(3.0) - 2.0 * f);
  return mix(
    mix(paper(cell), paper(cell + vec2f(1, 0)), m.x),
    mix(paper(cell + vec2f(0, 1)), paper(cell + vec2f(1, 1)), m.x),
    m.y
  );
}

// Distance to a soft layer of pigment.
fn veil(d: f32, spread: f32) -> f32 {
  let x = d / spread;
  return exp(-x * x);
}

@fragment
fn main(@builtin(position) coords: vec4f) -> @location(0) vec4f {
  let size = max(ubo.viewport, vec2f(1));
  let shortest = min(size.x, size.y);
  let point = (2.0 * coords.xy - size) / shortest;
  let listen = ubo.stateListen * smoothstep(0.0, 0.4, ubo.time - ubo.listenTimestamp);
  let thinking = ubo.stateThink * smoothstep(0.0, 0.5, ubo.time - ubo.thinkTimestamp);
  let speaking = ubo.stateSpeak * smoothstep(0.0, 0.3, ubo.time - ubo.speakTimestamp);
  let energy = clamp(ubo.micLevel + 0.5 * ubo.avgMag.y, 0.0, 1.0);
  let t = ubo.time * 0.62 + ubo.cumulativeAudio.x * 0.055;
  let rot = 0.22 * sin(0.88 * t) + thinking * 0.7 * t;
  let q = mat2x2f(cos(rot), sin(rot), -sin(rot), cos(rot)) * point;
  let sizePulse = 0.863 + 0.011 * sin(2.1 * t) + 0.053 * energy;
  let lobes = sin(4.2 * q.x + 3.2 * q.y - t) * cos(3.8 * q.y + t);
  let radius = sizePulse + (0.019 + listen * 0.015 + 0.021 * speaking) * lobes
    + 0.011 * sin(5.5 * q.y - 2.3 * q.x + t);
  let d = length(point) - radius;
  if (d > 0.14) { return vec4f(0); }
  let aa = 3.0 / shortest;
  let p = q / radius;
  let z = sqrt(max(0.0, 1.0 - dot(p, p)));
  let normal = vec3f(p, z);
  let fresnel = pow(1.0 - z, 2.0);
  let ink = ubo.bloopColorLow.rgb;
  let azure = ubo.bloopColorMain.rgb;
  let cobalt = ubo.bloopColorMid.rgb;
  let sky = ubo.bloopColorHigh.rgb;
  let pearl = mix(sky, vec3f(1.0), 0.88);

  // Bent, translucent bands seen through a moving spherical lens.
  let f = 1.45 * p + 0.38 * vec2f(sin(t), cos(0.68 * t)) * z;
  let ripple = sin(3.6 * f.x + f.y + t) * sin(f.x - 2.1 * f.y + 0.7 * t);
  let bend = 0.18 * sin(3.3 * f.x - f.y + t + ripple) + 0.085 * cos(2.7 * f.y + t);
  let fold = f.y + 0.42 * f.x + bend + 0.61 * z - 0.35 + 0.08 * ripple;
  let backlit = 0.5 + 0.5 * cos(2.4 * f.x - 2.2 * f.y - 1.7 * z + 0.56 * t);
  var col = mix(ink * 0.85, azure, backlit);
  col = mix(col, sky, 0.79 * smoothstep(-0.35, 0.84, -p.y - 0.56 * p.x));
  col = mix(col, pearl, 0.87 * veil(fold + 0.39, 0.52));
  col = mix(col, cobalt * 0.91, 0.82 * veil(fold - 0.16, 0.36));
  col = mix(col, ink, 0.75 * veil(fold - 0.05, 0.14));
  col = mix(col, sky, 0.9 * veil(fold - 0.57 + 0.24 * ripple, 0.2));
  let filament = veil(fold + 0.16 - 0.025 * ripple, 0.037 + 0.04 * z);
  col = mix(col, pearl, (0.3 + 0.54 * backlit) * filament);
  let glint = max(dot(normal, normalize(vec3f(-0.46, -0.62, 0.72))), 0.0);
  let caustic = veil(z - 0.37 - 0.09 * sin(t + p.x * 7.0), 0.087) * smoothstep(-0.62, 0.77, p.y + p.x);
  col = mix(col, pearl, 0.85 * pow(glint, 16.0) + 0.65 * caustic);
  col = mix(col, ink, 0.65 * veil(z - 0.25, 0.18));
  col = mix(col, pearl, 0.97 * fresnel);
  col += 0.3 * vec3f(veil(d + 0.012, 0.005 + aa));

  let strength = clamp(ubo.watercolorStrength, 0.0, 1.0);
  if (strength > 0.0) {
    let paperUV = coords.xy + vec2f(floor(ubo.time * 8.0) * ubo.watercolorAnimated);
    let grain = paper(paperUV) - 0.5;
    let cloud = wash(11.0 * p + vec2f(t * 0.1)) + wash(38.0 * p) - 1.0;
    col += vec3f(strength * (0.145 * grain + 0.092 * cloud));
  }
  let core = 1.0 - smoothstep(-aa, aa, d);
  let aura = 0.21 * veil(max(d, 0.0), 0.044 + 0.016 * listen);
  let alpha = core + (1.0 - core) * aura;
  return vec4f(clamp(col, vec3f(0), vec3f(1)) * core + sky * (1.0 - core) * aura, alpha);
}
`;

// Standalone version of OrbBloop in ambient / listen mode. The caller owns
// the display clock, including visibility and motion preferences.
async function makeBloop(host, shader, onLost) {
  const surface = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    canvas.setAttribute('aria-hidden', 'true');
    return canvas;
  };
  // Integrate the ambient sine analytically so skipping frames cannot alter
  // the pattern, and a suspended tab never advances the animation by itself.
  const level = t => .1 + .1 * Math.sin(2 * t);
  const phase = t => 1.5 * t + .75 * (1 - Math.cos(2 * t));
  const palette = [
    .10, .50, 1, 1,  .10, .20, .80, 1,
    .20, .40, .90, 1,  .50, .80, 1, 1
  ];
  let active = null;
  function lost(canvas) {
    if (active !== canvas) return;
    active = null;
    canvas.remove();
    onLost?.();
  }
  function attach(canvas, draw) {
    draw(0);
    host.appendChild(canvas);
    active = canvas;
    return seconds => {
      if (active !== canvas) return;
      try { draw(seconds); } catch { lost(canvas); }
    };
  }

  if (navigator.gpu && shader) {
    let device;
    try {
      const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'low-power' });
      if (adapter) {
        device = await adapter.requestDevice();
        const canvas = surface();
        const context = canvas.getContext('webgpu');
        if (!context) throw Error('WebGPU canvas unavailable');
        const format = navigator.gpu.getPreferredCanvasFormat();
        device.pushErrorScope('validation');
        context.configure({ device, format, alphaMode: 'premultiplied' });
        const vertex = device.createShaderModule({code: `
          @vertex fn triangle(@builtin(vertex_index) k: u32) -> @builtin(position) vec4f {
            let v = vec2f(f32((k << 1u) & 2u), f32(k & 2u));
            return vec4f(v * 2.0 - vec2f(1.0), 0.0, 1.0);
          }`});
        const pipeline = await device.createRenderPipelineAsync({
          layout: 'auto',
          vertex: { module: vertex, entryPoint: 'triangle' },
          fragment: { module: device.createShaderModule({code: shader}), entryPoint: 'main', targets: [{format}] }
        });
        const uniforms = new Float32Array(36);
        uniforms[2] = 1;
        uniforms.set([canvas.width, canvas.height, .5, 0, ...palette], 16);
        const buffer = device.createBuffer({
          size: uniforms.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
        });
        const group = device.createBindGroup({
          layout: pipeline.getBindGroupLayout(0),
          entries: [{ binding: 0, resource: { buffer } }]
        });
        if (await device.popErrorScope()) throw Error('WebGPU setup failed');
        device.lost.then(() => lost(canvas));
        return attach(canvas, seconds => {
          const a = level(seconds), b = phase(seconds);
          uniforms[0] = seconds;
          uniforms[1] = a;
          uniforms.set([a, .6*a, .4*a, a, b, .6*b, .4*b, b], 8);
          device.queue.writeBuffer(buffer, 0, uniforms);
          const encoder = device.createCommandEncoder();
          const pass = encoder.beginRenderPass({ colorAttachments: [{
            view: context.getCurrentTexture().createView(),
            loadOp: 'clear', clearValue: [0, 0, 0, 0], storeOp: 'store'
          }] });
          pass.setPipeline(pipeline);
          pass.setBindGroup(0, group);
          pass.draw(3);
          pass.end();
          device.queue.submit([encoder.finish()]);
        });
      }
    } catch { device?.destroy(); }
  }

  // A canvas bound to a WebGPU context cannot be reused for a WebGL context.
  try {
    const canvas = surface();
    const gl = canvas.getContext('webgl2', {
      alpha: true, premultipliedAlpha: true, depth: false, stencil: false,
      antialias: false, powerPreference: 'low-power'
    });
    if (!gl) return null;
    const program = gl.createProgram();
    function compile(type, source) {
      const part = gl.createShader(type);
      gl.shaderSource(part, source);
      gl.compileShader(part);
      if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) {
        gl.deleteShader(part);
        throw Error('Unsupported shader');
      }
      gl.attachShader(program, part);
      gl.deleteShader(part);
    }
    compile(gl.VERTEX_SHADER, `#version 300 es
      void main() {
        vec2 v = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
        gl_Position = vec4(v * 2.0 - 1.0, 0.0, 1.0);
      }`);
    compile(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float;
      uniform vec2 viewport;
      uniform vec3 clockData;
      uniform vec4 pigment[4];
      out vec4 result;

      float paper(vec2 p) {
        vec3 s = fract(p.xyx * vec3(.1031,.1099,.1253));
        s += dot(s, s.yzx + 33.33);
        return fract((s.x+s.y)*s.z);
      }
      float wash(vec2 p) {
        vec2 i=floor(p), f=fract(p), m=f*f*(3.0-2.0*f);
        return mix(mix(paper(i),paper(i+vec2(1,0)),m.x),
                   mix(paper(i+vec2(0,1)),paper(i+vec2(1)),m.x),m.y);
      }
      float veil(float d, float w) {
        float x=d/w;
        return exp(-x*x);
      }
      void main() {
        vec2 pixel = vec2(gl_FragCoord.x, viewport.y - gl_FragCoord.y);
        float side=min(viewport.x,viewport.y);
        vec2 point=(2.0*pixel-viewport)/side;
        float listening=smoothstep(0.0,.4,clockData.x);
        float t=clockData.x*.62 + clockData.z*.055;
        float rot=.22*sin(.88*t);
        vec2 q=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*point;
        float lobes=sin(4.2*q.x+3.2*q.y-t)*cos(3.8*q.y+t);
        float radius=.863+.011*sin(2.1*t)+.053*1.3*clockData.y+
          (.019+listening*.015)*lobes+.011*sin(5.5*q.y-2.3*q.x+t);
        float d=length(point)-radius;
        if(d>.14){result=vec4(0); return;}
        float aa=3.0/side;
        vec2 p=q/radius;
        float z=sqrt(max(0.0,1.0-dot(p,p)));
        float fresnel=(1.0-z)*(1.0-z);
        vec3 azure=pigment[0].rgb, ink=pigment[1].rgb;
        vec3 cobalt=pigment[2].rgb, sky=pigment[3].rgb;
        vec3 pearl=mix(sky,vec3(1),.88);

        vec2 f=1.45*p+.38*vec2(sin(t),cos(.68*t))*z;
        float ripple=sin(3.6*f.x+f.y+t)*sin(f.x-2.1*f.y+.7*t);
        float bend=.18*sin(3.3*f.x-f.y+t+ripple)+.085*cos(2.7*f.y+t);
        float fold=f.y+.42*f.x+bend+.61*z-.35+.08*ripple;
        float backlit=.5+.5*cos(2.4*f.x-2.2*f.y-1.7*z+.56*t);
        vec3 col=mix(ink*.85,azure,backlit);
        col=mix(col,sky,.79*smoothstep(-.35,.84,-p.y-.56*p.x));
        col=mix(col,pearl,.87*veil(fold+.39,.52));
        col=mix(col,cobalt*.91,.82*veil(fold-.16,.36));
        col=mix(col,ink,.75*veil(fold-.05,.14));
        col=mix(col,sky,.9*veil(fold-.57+.24*ripple,.2));
        float filament=veil(fold+.16-.025*ripple,.037+.04*z);
        col=mix(col,pearl,(.3+.54*backlit)*filament);
        float glint=max(dot(vec3(p,z),normalize(vec3(-.46,-.62,.72))),0.0);
        float caustic=veil(z-.37-.09*sin(t+p.x*7.0),.087)*smoothstep(-.62,.77,p.y+p.x);
        col=mix(col,pearl,.85*pow(glint,16.0)+.65*caustic);
        col=mix(col,ink,.65*veil(z-.25,.18));
        col=mix(col,pearl,.97*fresnel);
        col+=.3*veil(d+.012,.005+aa);
        float grain=paper(pixel)-.5;
        float cloud=wash(11.0*p+t*.1)+wash(38.0*p)-1.0;
        col+=.5*(.145*grain+.092*cloud);
        float core=1.0-smoothstep(-aa,aa,d);
        float aura=.21*veil(max(d,0.0),.044+.016*listening);
        result=vec4(clamp(col,0.0,1.0)*core+sky*(1.0-core)*aura,core+(1.0-core)*aura);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    gl.useProgram(program);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(gl.getUniformLocation(program, 'viewport'), canvas.width, canvas.height);
    gl.uniform4fv(gl.getUniformLocation(program, 'pigment[0]'), palette);
    const clock = gl.getUniformLocation(program, 'clockData');
    canvas.addEventListener('webglcontextlost', () => lost(canvas), {once: true});
    return attach(canvas, seconds => {
      gl.uniform3f(clock, seconds, level(seconds), phase(seconds));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  } catch { return null; }
}

// Static host adapter for the two React components. The shader and arc
// calculations are taken directly from their TypeScript sources.
const work=document.getElementById('work'), services=document.getElementById('services');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const band=document.getElementById('image-band');
const mediaKeys=['ahead','ck1','space','ck3','ifc','ck2','ritual','shanghai'];
function runOrb(){
 const host=document.getElementById('orb-bloop');
 let draw=null,clock=0,previous=0,frame=0,inView=false;
 const visible=()=>inView&&!document.hidden&&!reduced.matches;
 const tick=now=>{
  if(!visible()||!draw){previous=frame=0;return}
  if(!previous||now-previous>=32){
   if(previous)clock+=Math.min(80,now-previous)*.001;
   previous=now;
   draw(clock);
  }
  frame=requestAnimationFrame(tick);
 };
 const start=()=>{if(draw&&visible()&&!frame)frame=requestAnimationFrame(tick)};
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;start()}).observe(host);
 reduced.addEventListener('change',start);
 document.addEventListener('visibilitychange',start);
 makeBloop(host,BLOOP_WGSL,()=>{draw=null}).then(fn=>{draw=fn;start()}).catch(()=>{draw=null});
}
function runCylinder(){
 // Blob references prevent every slice in the standalone file from carrying
 // a second copy of the original base64 image.
 const urls=new Map();
 const photo=key=>{
  if(!urls.has(key)){
   const marker=document.createElement('template');
   marker.innerHTML=img(key,'');
   let url=marker.content.firstElementChild.getAttribute('src');
   if(url.startsWith('data:')){
    const bytes=Uint8Array.from(atob(url.substring(url.indexOf(',')+1)),c=>c.charCodeAt(0));
    url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
   }
   urls.set(key,url);
  }
  return urls.get(key);
 };
 const images=mediaKeys.map(key=>{const el=new Image();el.alt='';el.draggable=false;el.src=photo(key);return el});
 let geometry='';
 const layout=()=>{
  const w=band.clientWidth,h=band.clientHeight, stamp=[w,h,reduced.matches].join('/');
  if(!w||!h||geometry===stamp)return;
  geometry=stamp;
  const scene=document.createElement('div');scene.className='arc-scene';
  if(reduced.matches){
   for(let i=0;i<11;i++){
    const item=document.createElement('span');item.className='static-frame';
    item.append(images[i%images.length].cloneNode());scene.append(item);
   }
   band.replaceChildren(scene);return;
  }
  const mobile=w<=600,tilt=mobile?61:74,bend=tilt*Math.PI/180;
  const tile=mobile?56:55,ratio=mobile?.86:1.01,gap=mobile?7:6,speed=4.5;
  const {columns,sweep,unit,limit}=measure(w,h,tile,ratio,gap,bend);
  const height=Math.min(h*tile/100,w*MAX_WIDTH*.01/ratio);
  const width=height*ratio,radius=arc(bend)*w,share=width/SLICES;
  const period=columns*speed;
  scene.style.perspective=radius*CAMERA+'px';
  scene.style.setProperty('--r',radius+'px');
  scene.style.setProperty('--duration',period+'s');
  scene.style.setProperty('--sweep',sweep+'deg');
  // Hide facets that have already left the viewing cone.
  const hide=(sweep-limit)/(2*sweep)*100;
  const rules=document.createElement('style');
  rules.textContent='@keyframes into-view{0%,'+hide+'%,100%,'+(100-hide)+'%{visibility:hidden}'+(hide+.001)+'%,'+(99.999-hide)+'%{visibility:visible}}';
  scene.append(rules);
  for(let t=0;t<columns;t++){
   const first=columns-t-1;
   const frame=document.createElement('div');
   frame.className='arc-tile';
   Object.assign(frame.style,{width:width+'px',height:height+'px',top:(h-height)/2+'px',left:(w-width)/2+'px',animationName:'arc-sweep,into-view',animationDelay:-(t+.44)*speed+'s'});
   for(let k=0;k<SLICES;k++){
    const slice=document.createElement('div');slice.className='arc-slice';
    const theta=(.5-(k+.5)/SLICES)*ratio*unit;
    Object.assign(slice.style,{left:(width-share)/2+'px',width:(share+(k===SLICES-1?0:1.05))+'px',
     transform:'translateZ('+radius+'px) rotateY('+theta+'deg) translateZ(-'+radius+'px)'});
    const cell=images[first%images.length].cloneNode();
    cell.style.left=(-k*share)+'px';cell.style.width=width+'px';
    slice.append(cell);frame.append(slice);
   }
   frame.onanimationiteration=e=>{
    if(e.animationName!=='arc-sweep'||e.target!==frame)return;
    const lap=Math.round(e.elapsedTime/period);
    const next=images[(lap*columns+first)%images.length];
    for(const slice of frame.children)slice.firstElementChild.src=next.src;
   };
   scene.append(frame);
  }
  band.replaceChildren(scene);
 };
 layout();
 new ResizeObserver(layout).observe(band);
 reduced.addEventListener('change',layout);
}
function serviceStack(){
 const menu=document.querySelector('body>header');
 const viewport=matchMedia('(min-width:901px) and (min-height:660px) and (prefers-reduced-motion:no-preference)');
 let panels=[],ticket=0,canPin=false,top=0,active=false;
 const sync=()=>{
  ticket=0;
  if(!canPin||!active)return;
  const tops=panels.map(el=>el.getBoundingClientRect().top);
  for(let i=0;i<panels.length-1;i++){
   const h=panels[i].offsetHeight;
   const pct=Math.max(0,Math.min(1,(top+h-tops[i+1])/h));
   panels[i].style.setProperty('--covered',pct.toFixed(4));
  }
 };
 const requestUpdate=()=>{if(active&&canPin&&!ticket)ticket=requestAnimationFrame(sync)};
 const calc=()=>{
  top=menu.offsetHeight+16;
  canPin=viewport.matches&&panels.every(el=>el.offsetHeight+top+10<innerHeight);
  panels.forEach(el=>el.toggleAttribute('data-pin',canPin));
  requestUpdate();
 };
 const ro=new ResizeObserver(calc);
 const connect=()=>{
  ro.disconnect();
  panels=Array.from(services.querySelectorAll('.offer-panel'));
  panels.forEach(el=>ro.observe(el));ro.observe(menu);
  calc();
 };
 const refresh=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;services.classList.toggle('offscreen',!active);requestUpdate()});
 refresh.observe(services);
 window.addEventListener('servicepanels',connect);
 window.addEventListener('resize',calc);
 window.addEventListener('scroll',requestUpdate,{passive:true});
 viewport.addEventListener('change',calc);
 services.addEventListener('focusin',e=>{
  if(!canPin||!e.target.matches(':focus-visible'))return;
  const current=e.target.closest('.offer-panel');
  if(!current)return;
  const pos=current.getBoundingClientRect(),next=current.nextElementSibling;
  if((next&&next.getBoundingClientRect().top<pos.bottom)||pos.bottom>innerHeight){
   const first=document.getElementById('offers').getBoundingClientRect().top;
   const offset=panels.slice(0,panels.indexOf(current)).reduce((n,el)=>n+el.offsetHeight+parseFloat(getComputedStyle(el.parentNode).rowGap),0);
   window.scrollBy({top:first+offset-top,behavior:'instant'});
  }
 });
 connect();
}
const activePage=document.documentElement.dataset.page;
if(activePage==='intro'&&!window.jaeReactUI)runOrb();
if(activePage==='services'){
 serviceStack();
 if(!window.jaeReactUI)runCylinder();
}

// The curtain and photographic strip belong to the work page alone.
if(activePage==='projects'){
 const process=document.getElementById('process');
 const pin=process.querySelector('.step-pin');
 const label=pin.querySelector('.step-display');
 const marker=label.querySelector('strong'), heading=label.querySelector('b');
 const reel=document.querySelector('.photo-run');
 const header=document.querySelector('body>header');
 let chapters=[],active=-1,frame=0;
 function sync(){
  frame=0;
  const anchor=header.offsetHeight+(innerHeight-header.offsetHeight)*.5;
  const index=chapters.reduce((n,el,i)=>el.getBoundingClientRect().top<anchor?i:n,0);
  if(index!==active&&chapters.length){
   active=index;
   process.dataset.scene=index;
   marker.textContent='0'+(index+1)+' / 04';
   heading.textContent=chapters[index].querySelector('h3').textContent;
   if(!reduced.matches&&heading.animate)heading.animate([{opacity:.2,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:450,easing:'cubic-bezier(.16,.68,.16,1)'});
   chapters.forEach((el,i)=>el.classList.toggle('reading',i===index));
  }
  const rect=reel.getBoundingClientRect();
  if(rect.top<=innerHeight&&rect.bottom>=0){
   const position=reduced.matches?.5:Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+rect.height)));
   reel.style.setProperty('--position',position.toFixed(4));
  }
 }
 const update=()=>{if(!frame)frame=requestAnimationFrame(sync)};
 const init=()=>{
  chapters=Array.from(process.querySelectorAll('#steps>li'));
  active=-1;sync();
 };
 window.addEventListener('stagesready',init);
 window.addEventListener('scroll',update,{passive:true});
 window.addEventListener('resize',update);
 reduced.addEventListener('change',update);
 init();
}

// Independent, decorative capsule pile for the About section.
(()=>{
 const tray=document.querySelector('html[data-page="projects"] #about .skill-tray');
 if(!tray)return;
 const W=500,H=276,reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 // Centre, width, resting angle and bilingual label. Dots have no spine.
 const items=[
  [76,-64,137,-23,'브랜딩','Branding'],
  [244,-42,204,0,'글로벌 마케팅','Global marketing'],
  [426,-64,130,0,'콘텐츠','Content'],
  [69,-140,106,-20,'CRM','CRM'],
  [236,-119,142,0,'K-Beauty','K-Beauty'],
  [366,-135,88,0,'PR','PR'],
  [456,-194,104,55,'릴스','Reels'],
  [94,-264,166,-25,'이커머스','Commerce'],
  [256,-237,42,0,'','','#deff47'],
  [321,-286,31,0,'','','#414bdb']
 ];
 const pieces=items.map(([x,y,w,degrees,ko,en,color])=>{
  const a=degrees*Math.PI/180,u=Math.cos(a),v=Math.sin(a);
  const h=color?w:56,r=h/2,L=(w-h)/2;
  const node=document.createElement('span');
  node.style.width=100*w/W+'%';node.style.height=100*h/H+'%';
  if(color)node.style.background=color;
  tray.append(node);
  return {x,y,w,h,L,u,v,r,ko,en,node,degrees,vx:0,vy:0,
   ex:r+Math.abs(u*L)+1.5,ey:r+Math.abs(v*L)+1.5};
 });
 const labels=()=>{
  const english=document.documentElement.lang.startsWith('en');
  for(const p of pieces)p.node.textContent=p.ko?'#'+(english?p.en:p.ko):'';
 };
 labels();
 new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 let held=null,target=null,frame=0,steps=0,last=0,carry=0,entered=false;
 function paint(){
  for(const p of pieces){
   p.node.style.transform='translate('+(100*p.x/p.w-50).toFixed(3)+'%,'+
    (100*p.y/p.h-50).toFixed(3)+'%) rotate('+p.degrees+'deg)';
  }
 }
 function edges(a){
  a.x=clamp(a.x,a.ex,W-a.ex);
  a.y=Math.min(a.y,H-a.ey);
  if(entered&&a.y<a.ey&&a.wasInside)a.y=a.ey;
  if(a.y>a.ey)a.wasInside=true;
 }
 // Project the endpoints of each capsule spine onto its neighbour. The
 // shortest vector separates the rounded edges, even at different angles.
 function resolve(a,b){
  if(Math.abs(a.x-b.x)>a.ex+b.ex||Math.abs(a.y-b.y)>a.ey+b.ey)return;
  let dx=0,dy=0,best=Infinity;
  for(let i=0;i<4;i++){
   const sign=i<2?1:-1,m=i<2?a:b,n=i<2?b:a;
   const d=i%2?m.L:-m.L;
   const x=m.x-n.x+d*m.u,y=m.y-n.y+d*m.v;
   const t=clamp(x*n.u+y*n.v,-n.L,n.L);
   const sx=x-t*n.u,sy=y-t*n.v,len=sx*sx+sy*sy;
   if(len<best){best=len;dx=sx*sign;dy=sy*sign}
  }
  const dist=Math.sqrt(best),margin=a.r+b.r+1.6;
  if(dist>=margin||dist<1e-6)return;
  const f=(margin-dist)/dist;
  const k=a===held ? .13 : b===held ? .87 : .5;
  a.x+=dx*f*k;a.y+=dy*f*k;b.x-=dx*f*(1-k);b.y-=dy*f*(1-k);
  return margin-dist;
 }
 function step(){
  for(const p of pieces){
   p.px=p.x;p.py=p.y;
   if(p===held){
    p.vx=clamp((target.x-p.x)*.48,-9,9);
    p.vy=clamp((target.y-p.y)*.48,-9,9);
   }else{
    p.vx*=.963;p.vy=Math.min(p.vy*.995+.29,10);
   }
   p.x+=p.vx;p.y+=p.vy;edges(p);
  }
  for(let i=0;i<6;i++){
   for(let j=0;j<pieces.length;j++){
    const p=pieces[j];
    for(let k=j+1;k<pieces.length;k++)resolve(p,pieces[k]);
    edges(p);
   }
   for(const p of pieces)edges(p);
  }
  for(const p of pieces){
   const dx=p.x-p.px,dy=p.y-p.py;
   p.vx=dx*.95;p.vy=p.vy>3&&dy<.4?-p.vy*.26:dy;
  }
 }
 function stop(){
  cancelAnimationFrame(frame);frame=last=carry=0;
  for(const p of pieces){p.vx=p.vy=0}
 }
 // A very wide tag can jam under two others at the rim after a throw.
 // Release the pressure, or return the group to a known good resting pose.
 function settle(){
  stop();
  let pressure=0;
  for(let n=0;n<90;n++){
   pressure=0;
   for(let j=0;j<pieces.length;j++){
    const a=pieces[j];
    for(let k=j+1;k<pieces.length;k++)pressure=Math.max(pressure,resolve(a,pieces[k])||0);
    edges(a);
   }
   if(pressure<.1)break;
  }
  if(pressure>1){
   pieces.forEach((p,i)=>{p.x=items[i][0];p.y=items[i][1];p.wasInside=false});
   for(let i=0;i<260;i++)step();
   stop();
  }
  paint();
 }
 function advance(t){
  frame=0;carry+=last?Math.min(50,t-last):12;last=t;
  while(carry>=1000/90){step();carry-=1000/90;steps++}
  paint();
  if(steps<260||held)frame=requestAnimationFrame(advance);
  else settle();
 }
 function begin(){
  steps=0;
  if(reduce.matches){stop();for(let i=0;i<260;i++)step();settle();return}
  if(!frame)frame=requestAnimationFrame(advance);
 }
 paint();
 const view=new IntersectionObserver(([e])=>{
  if(!e.isIntersecting)return;
  entered=true;view.disconnect();begin();
 },{threshold:.15});
 view.observe(tray);
 tray.addEventListener('pointerdown',e=>{
  if(!entered||reduce.matches||!e.isPrimary||e.button!==0)return;
  const p=pieces.find(item=>item.node===e.target);if(!p)return;
  const r=tray.getBoundingClientRect();
  held=p;target={x:p.x,y:p.y,dx:p.x-e.clientX*W/r.width,dy:p.y-e.clientY*H/r.height,id:e.pointerId};
  p.node.setPointerCapture(e.pointerId);p.node.classList.add('held');begin();
 });
 tray.addEventListener('pointermove',e=>{
  if(!held||target.id!==e.pointerId)return;
  const r=tray.getBoundingClientRect();
  target.x=clamp(target.dx+e.clientX*W/r.width,held.ex,W-held.ex);
  target.y=clamp(target.dy+e.clientY*H/r.height,held.ey,H-held.ey);
 });
 function release(e){
  if(!held||e&&target.id!==e.pointerId)return;
  held.node.classList.remove('held');held=null;target=null;begin();
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])tray.addEventListener(name,release);
 reduce.addEventListener('change',()=>{if(entered){release();begin()}});
})();

})();