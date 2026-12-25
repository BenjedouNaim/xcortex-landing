// The linked rings of the logo, raymarched in WebGL. One renderer, three scenes, picked by the canvas's data-ring:
//   hero   two linked rings over public/hero.jpg, matched to the photo's framing; they start to part as the hero leaves
//   stack  the pair opens into four flat rings, one per layer of a system; the layer being read turns white
//   lock   two parted rings slide back together as the contact section arrives
// motion.js loads this file when a scene is near, with motion allowed. Each canvas sits over a still image and fades in
// once its first frame is drawn; any failure leaves the still.
;(function () {
  var w = window
  var d = document

  var SCENES = {
    hero: { n: 2, bound: 1.1, slope: 0.75 },
    stack: { n: 4, bound: 1.15, slope: 0.62, night: 1 },
    lock: { n: 2, bound: 1.7, slope: 0.75, night: 1 },
  }

  function fragment(s) {
    return [
      'precision highp float;',
      '#define N ' + s.n,
      '#define NIGHT ' + (s.night || 0).toFixed(1),
      // uP[i]: ring i's centre (xyz) and its roll about z. uL[i]: how lit it is.
      'uniform vec3 uC;uniform vec2 uM;uniform float uT;uniform vec4 uP[N];uniform float uL[N];',
      // Ring: a stadium centre line (half length L, radius R) swept by a rounded box (half width TW, half height TH).
      'const float L=.1,R=.34,TW=.05,TH=.065,RR=.011,CP=' + s.slope.toFixed(3) + ';',
      'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
      'float ring(vec3 p){vec2 q=vec2(length(vec2(max(abs(p.x)-L,0.),p.z))-R,p.y);vec2 b=abs(q)-vec2(TW,TH)+RR;return length(max(b,0.))+min(max(b.x,b.y),0.)-RR;}',
      'vec3 turn(vec3 p){p.xz*=rot(uM.x);p.yz*=rot(uM.y);return p;}',
      'float one(vec3 p,vec4 o){p-=o.xyz;p.xy*=rot(o.w);return ring(p);}',
      'float map(vec3 p){p=turn(p);float m=9.;for(int i=0;i<N;i++)m=min(m,one(p,uP[i]));return m;}',
      'float lit(vec3 p){p=turn(p);float m=9.,l=0.;for(int i=0;i<N;i++){float e=one(p,uP[i]);if(e<m){m=e;l=uL[i];}}return l;}',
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
      '  float bb=dot(ro,rd),cc=dot(ro,ro)-' + s.bound.toFixed(3) + ',h=bb*bb-cc;',
      '  if(h<0.){gl_FragColor=vec4(0.);return;}',
      '  h=sqrt(h);float t=-bb-h,te=-bb+h,dm=1.,e=1.,px=1./(uC.z*4.);',
      '  for(int i=0;i<80;i++){e=map(ro+rd*t);dm=min(dm,e/t);if(e<.0004||t>te)break;t+=e;}',
      '  if(t>te||e>.003){float a=1.-smoothstep(0.,px*1.5,dm);gl_FragColor=vec4(vec3(.03+.05*NIGHT)*a,a);return;}',
      '  vec3 q=ro+rd*t,n=nrm(q),r=reflect(rd,n);',
      '  float f=.04+.96*pow(1.-max(dot(n,-rd),0.),5.);',
      '  float ao=clamp(map(q+n*.05)/.05,.25,1.);',
      '  vec3 g=normalize(vec3(sin(uT*.35)*.9,.55,.7));',
      '  float glint=pow(max(dot(r,g),0.),900.)*3.;',
      '  float ny=n.y*n.y,bev=pow(4.*ny*(1.-ny),6.)*(.45+.55*smoothstep(-.4,.9,dot(r,normalize(vec3(sin(uT*.2)*.6-.2,.8,.5)))));',
      // Bevel lines: the photo's thin bright edges, where the normal turns from the face to the wall.
      '  vec3 col=vec3(.006)+env(r)*(.25+.75*f)*ao+vec3(.9)*f*.18+bev*1.3*ao+glint;',
      '  col=col/(1.+col*.35);',
      // On the dark sections the rings are graphite, so they stand off the black behind them.
      '  col+=NIGHT*vec3(.035+.075*max(n.y,0.)+.09*max(dot(n,normalize(vec3(-.75,.1,.6))),0.))*ao;',
      // A lit ring is white and matte: soft light from above and the front left.
      '  float dif=.42+.4*max(n.y,0.)+.26*max(dot(n,normalize(vec3(-.6,.3,.7))),0.);',
      '  col=mix(col,vec3(dif)*mix(.8,1.,ao)+bev*.12,lit(q));',
      '  gl_FragColor=vec4(min(col,1.),1.);}',
    ].join('\n')
  }

  var mix = function (a, b, k) {
    return a + (b - a) * k
  }
  var clamp = function (x) {
    return Math.max(0, Math.min(1, x))
  }
  var smooth = function (x) {
    x = clamp(x)
    return x * x * (3 - 2 * x)
  }

  function mount(canvas) {
    var name = canvas.getAttribute('data-ring')
    var scene = SCENES[name]
    var still = canvas.parentNode.querySelector('img')
    var gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' })
    if (!gl || !still) return

    function shader(type, src) {
      var s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    var prog = gl.createProgram()
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'))
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fragment(scene)))
    gl.linkProgram(prog)
    // Asking for the link result blocks the page until the driver is done, which can take most of a second. Where the
    // browser compiles in the background, wait for it to say it has finished; the still shows meanwhile.
    var ext = gl.getExtension('KHR_parallel_shader_compile')
    ;(function wait() {
      if (ext && !gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR)) return setTimeout(wait, 60)
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) start(canvas, still, name, scene, gl, prog)
    })()
  }

  function start(canvas, still, name, scene, gl, prog) {
    var section = canvas.closest('section')
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    var u = {}
    ;['uC', 'uM', 'uT', 'uP', 'uL'].forEach(function (k) {
      u[k] = gl.getUniformLocation(prog, k)
    })
    var pose = new Float32Array(scene.n * 4)
    var light = new Float32Array(scene.n)

    // The hero rings live on wide screens only; phones keep the photo.
    var wide = name === 'hero' ? w.matchMedia('(min-width: 768px)') : { matches: true }
    var onScreen = false
    var lost = false
    var shown = false
    var raf = 0
    var t0 = 0
    var aim = { x: 0, y: 0 }
    var cur = { x: 0, y: 0 }
    var open = 0
    // Drawn above screen resolution so inner edges come out smooth; steps down if frames run long.
    var scale = Math.min(Math.max(w.devicePixelRatio || 1, 1.5), 2)
    var last = 0
    var slow = 0

    function layout() {
      var W = canvas.clientWidth
      var H = canvas.clientHeight
      canvas.width = Math.round(W * scale)
      canvas.height = Math.round(H * scale)
      gl.viewport(0, 0, canvas.width, canvas.height)
      var x = W / 2
      var y = H / 2
      var size
      if (name === 'hero') {
        // Where the rings sit in hero.jpg (2528x1422): centre and height as fractions of the photo.
        var s = Math.max(W / 2528, H / 1422)
        var pos = getComputedStyle(still).objectPosition.split(' ')
        x = (W - 2528 * s) * (parseFloat(pos[0]) / 100) + 0.711 * 2528 * s
        y = H - ((H - 1422 * s) * (parseFloat(pos[1]) / 100) + 0.515 * 1422 * s)
        size = 0.571 * 1422 * s
      } else size = name === 'stack' ? Math.min(W / 1.3, H / 1.5) : Math.min(W / 1.5, H / 1.5)
      gl.uniform3f(u.uC, x * scale, y * scale, size * scale)
    }

    // The pair as it sits in the logo: ring 0 at the back, ring 1 at the front, each rolled the other way.
    function linked(i, half, roll) {
      var side = i ? 1 : -1
      pose.set([0, 0, half * side, -roll * side], i * 4)
    }

    function place(t) {
      var box = section.getBoundingClientRect()
      var vh = w.innerHeight
      if (name === 'hero') {
        var gone = clamp(-box.top / (box.height || 1))
        // Motion eases in from the photo's pose, so the crossfade hides no jump.
        var k = smooth(t / 2.5)
        linked(0, 0.245 + gone * 0.2, 0.13)
        linked(1, 0.245 + gone * 0.2, 0.13)
        gl.uniform2f(u.uM, k * (0.2 * Math.sin(t * 0.3) + cur.x * 0.3) + gone * 0.9, k * cur.y * 0.12 + gone * 0.25)
      } else if (name === 'stack') {
        // Opens over the first fifth of the scroll scene, just before the first layer is read.
        // No data-step: motion.js found the scene is not pinned. Hold the open pose, like the still.
        var pinned = section.dataset.step !== undefined
        var p = pinned ? -box.top / (box.height - vh) : 0.5
        open = pinned ? open + (smooth((p + 0.06) / 0.24) - open) * 0.14 : 1
        var step = Number(section.dataset.step || 0)
        for (var i = 0; i < 4; i++) {
          var back = i < 2 ? -1 : 1
          pose.set([0, mix(0, (i - 1.5) * 0.31, open), mix(0.245 * back, 0, open), mix(-0.13 * back, 0, open)], i * 4)
          light[i] += ((step === i + 1 ? 1 : 0) - light[i]) * 0.12
        }
        gl.uniform2f(u.uM, 0.35 + open * 0.45 + clamp(p) * 0.7 + 0.05 * Math.sin(t * 0.4) + cur.x * 0.12, cur.y * 0.05)
      } else {
        // Closed by the time the section fills the screen, or is fully in view on a screen taller than it.
        var c = smooth((vh - box.top) / (Math.min(vh, box.height) * 0.95))
        open += (c - open) * 0.1
        linked(0, mix(0.72, 0.245, open), mix(0.7, 0.13, open))
        linked(1, mix(0.72, 0.245, open), mix(0.7, 0.13, open))
        gl.uniform2f(u.uM, mix(-1.1, 0.1, open) + 0.12 * Math.sin(t * 0.3) + cur.x * 0.25, cur.y * 0.1)
      }
      gl.uniform4fv(u.uP, pose)
      gl.uniform1fv(u.uL, light)
    }

    function frame(now) {
      raf = 0
      if (!running()) {
        last = 0
        return
      }
      if (last) {
        slow = now - last > 28 ? slow + 1 : Math.max(0, slow - 1)
        if (slow > 30 && scale > 0.75) {
          scale = scale > 1 ? 1 : 0.75
          slow = 0
          layout()
        }
      }
      last = now
      if (!t0) t0 = now
      var t = (now - t0) / 1000
      cur.x += (aim.x - cur.x) * 0.05
      cur.y += (aim.y - cur.y) * 0.05
      place(t)
      gl.uniform1f(u.uT, t)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!shown) {
        shown = true
        requestAnimationFrame(function () {
          reveal(true)
        })
      }
      raf = requestAnimationFrame(frame)
    }

    function reveal(live) {
      canvas.style.transition = still.style.transition = 'opacity 0.9s ease'
      canvas.style.opacity = live ? '1' : ''
      still.style.opacity = live ? '0' : ''
    }
    function running() {
      return onScreen && !lost && !d.hidden && wide.matches
    }
    function kick() {
      if (!raf && running()) raf = requestAnimationFrame(frame)
    }

    new IntersectionObserver(function (e) {
      onScreen = e[e.length - 1].isIntersecting
      kick()
    }).observe(canvas)
    new ResizeObserver(function () {
      if (lost) return
      layout()
      if (shown) reveal(wide.matches)
      kick()
    }).observe(canvas)
    d.addEventListener('visibilitychange', kick)
    w.addEventListener('pointermove', function (e) {
      aim.x = (e.clientX / w.innerWidth) * 2 - 1
      aim.y = (e.clientY / w.innerHeight) * 2 - 1
    }, { passive: true })
    canvas.addEventListener('webglcontextlost', function () {
      lost = true
      reveal(false)
    })
  }

  ;[].forEach.call(d.querySelectorAll('[data-ring]'), mount)
})()
