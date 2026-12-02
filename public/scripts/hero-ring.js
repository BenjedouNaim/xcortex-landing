// Live version of public/hero.jpg: the two linked rings, raymarched in WebGL, drawn over the photo and crossfaded in once
// the first frame is ready. motion.js loads this file only from 768px up, with motion allowed. Any failure leaves the photo.
;(function () {
  var w = window
  var canvas = document.querySelector('[data-hero-ring]')
  var img = canvas && canvas.parentNode.querySelector('img')
  if (!img) return
  var gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' })
  if (!gl) return

  var vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
  var fs = [
    'precision highp float;',
    'uniform vec3 uC;uniform vec3 uM;uniform float uT;',
    // Ring: a stadium centre line (half length L, radius R) swept by a rounded box (half width TW, half height TH).
    'const float L=.1,R=.34,TW=.05,TH=.065,RR=.011,CP=.75;',
    'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
    'float ring(vec3 p){vec2 q=vec2(length(vec2(max(abs(p.x)-L,0.),p.z))-R,p.y);vec2 b=abs(q)-vec2(TW,TH)+RR;return length(max(b,0.))+min(max(b.x,b.y),0.)-RR;}',
    'float map(vec3 p){',
    '  p.xz*=rot(uM.x);p.yz*=rot(uM.y);',
    // Linked: both centres sit on the z axis and each ring rolls the other way about it, so each passes through the other.
    '  vec3 a=p-vec3(0.,0.,-.245);a.xy*=rot(.13);',
    '  vec3 b=p-vec3(0.,0.,.245);b.xy*=rot(-.13);',
    '  return min(ring(a),ring(b));}',
    'vec3 nrm(vec3 p){vec2 e=vec2(.0006,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}',
    // A dark studio with a softbox overhead, a key strip front left and a cool rim back right.
    'vec3 env(vec3 d){',
    '  float top=smoothstep(.3,1.,d.y)*.16+smoothstep(.95,.995,d.y);',
    '  float key=smoothstep(.985,.998,dot(d,normalize(vec3(-.5,.55,.67))));',
    '  float rim=smoothstep(.95,.995,dot(d,normalize(vec3(.7,.35,-.6))));',
    '  float room=.035*smoothstep(-.3,.6,d.y);',
    '  return vec3(1.)*(top*1.4+key*2.2+room)+vec3(.85,.9,1.)*rim*1.6;}',
    'void main(){',
    '  vec2 p=(gl_FragCoord.xy-uC.xy)/uC.z;',
    '  vec3 ro=vec3(0.,0.,4.),rd=normalize(vec3(p,-4.));',
    '  ro.yz*=rot(-CP);rd.yz*=rot(-CP);',
    // Bounding sphere: most of the canvas is empty and stops here.
    '  float bb=dot(ro,rd),cc=dot(ro,ro)-.75,h=bb*bb-cc;',
    '  if(h<0.){gl_FragColor=vec4(0.);return;}',
    '  h=sqrt(h);float t=-bb-h,te=-bb+h,dm=1.,px=1./(uC.z*4.);',
    '  for(int i=0;i<80;i++){float d=map(ro+rd*t);dm=min(dm,d/t);if(d<.0004||t>te)break;t+=d;}',
    '  if(t>te){float a=1.-smoothstep(0.,px*1.5,dm);gl_FragColor=vec4(vec3(.03)*a,a);return;}',
    '  vec3 q=ro+rd*t,n=nrm(q),r=reflect(rd,n);',
    '  float f=.04+.96*pow(1.-max(dot(n,-rd),0.),5.);',
    '  float ao=clamp(map(q+n*.05)/.05,.25,1.);',
    '  vec3 g=normalize(vec3(sin(uT*.35)*.9,.55,.7));',
    '  float glint=pow(max(dot(r,g),0.),900.)*3.;',
    '  float ny=n.y*n.y,bev=pow(4.*ny*(1.-ny),6.)*(.45+.55*smoothstep(-.4,.9,dot(r,normalize(vec3(sin(uT*.2)*.6-.2,.8,.5)))));',
    // Bevel lines: the photo's thin bright edges, where the normal turns from the face to the wall.
    '  vec3 col=vec3(.006)+env(r)*(.25+.75*f)*ao+vec3(.9)*f*.18+bev*1.3*ao+glint;',
    '  col=col/(1.+col*.35);',
    '  gl_FragColor=vec4(col,1.);}',
  ].join('\n')

  function shader(type, src) {
    var s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
  }
  var v = shader(gl.VERTEX_SHADER, vs)
  var f = shader(gl.FRAGMENT_SHADER, fs)
  if (!v || !f) return
  var prog = gl.createProgram()
  gl.attachShader(prog, v)
  gl.attachShader(prog, f)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  var uC = gl.getUniformLocation(prog, 'uC')
  var uM = gl.getUniformLocation(prog, 'uM')
  var uT = gl.getUniformLocation(prog, 'uT')

  var wide = w.matchMedia('(min-width: 768px)')
  var lg = w.matchMedia('(min-width: 1024px)')
  var hero = canvas.closest('section')
  var visible = true
  var shown = false
  var raf = 0
  var t0 = 0
  var aim = { x: 0, y: 0 }
  var cur = { x: 0, y: 0 }

  // Where the rings sit in hero.jpg (2528x1422): centre and height as fractions of the photo.
  function layout() {
    var W = canvas.clientWidth
    var H = canvas.clientHeight
    var dpr = Math.min(w.devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
    var s = Math.max(W / 2528, H / 1422)
    var iw = 2528 * s
    var ih = 1422 * s
    var pos = getComputedStyle(img).objectPosition.split(' ')
    var ox = (W - iw) * (parseFloat(pos[0]) / 100)
    var oy = (H - ih) * (parseFloat(pos[1]) / 100)
    gl.uniform3f(uC, (ox + 0.711 * iw) * dpr, (H - (oy + 0.515 * ih)) * dpr, 0.571 * ih * dpr)
  }

  function frame(now) {
    raf = 0
    if (!visible || !wide.matches) return
    if (!t0) t0 = now
    var t = (now - t0) / 1000
    // Motion eases in from the photo's pose, so the crossfade hides no jump.
    var k = Math.min(t / 2.5, 1)
    k = k * k * (3 - 2 * k)
    cur.x += (aim.x - cur.x) * 0.05
    cur.y += (aim.y - cur.y) * 0.05
    var sc = Math.min(w.scrollY / (hero.offsetHeight || 1), 1)
    gl.uniform3f(uM, k * (0.2 * Math.sin(t * 0.3) + cur.x * 0.3) + sc * 0.9, k * cur.y * 0.12 + sc * 0.25, 0)
    gl.uniform1f(uT, t)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!shown) {
      shown = true
      requestAnimationFrame(reveal)
    }
    raf = requestAnimationFrame(frame)
  }

  function reveal() {
    var o = lg.matches ? '1' : '0.9'
    canvas.style.transition = img.style.transition = 'opacity 0.9s ease'
    canvas.style.opacity = o
    img.style.opacity = '0'
  }

  function kick() {
    if (!raf && visible && wide.matches) raf = requestAnimationFrame(frame)
  }

  function onWide() {
    if (wide.matches) {
      layout()
      if (shown) reveal()
      kick()
    } else {
      canvas.style.opacity = ''
      img.style.opacity = ''
    }
  }

  new IntersectionObserver(function (e) {
    visible = e[0].isIntersecting && !document.hidden
    kick()
  }).observe(hero)
  document.addEventListener('visibilitychange', function () {
    visible = !document.hidden
    kick()
  })
  w.addEventListener('resize', onWide)
  w.addEventListener('pointermove', function (e) {
    aim.x = (e.clientX / w.innerWidth) * 2 - 1
    aim.y = (e.clientY / w.innerHeight) * 2 - 1
  }, { passive: true })
  canvas.addEventListener('webglcontextlost', function () {
    cancelAnimationFrame(raf)
    raf = 0
    visible = false
    canvas.style.opacity = '0'
    img.style.opacity = ''
  })

  layout()
  kick()
})()
