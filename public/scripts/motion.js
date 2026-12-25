// Port of the motion in legacy/main.js: reveal, active nav, progress hairline, hero pill, anchors, FAQ.
// Loaded as a plain deferred script, so it runs at parse time without waiting for React. Anything that edits markup React
// also renders waits for hydration (afterHydration), because React logs a mismatch if it finds the server HTML already changed.
;(function () {
  var d = document
  var root = d.documentElement
  var w = window
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches
  var all = function (sel, from) {
    return [].slice.call((from || d).querySelectorAll(sel))
  }
  var byId = function (id) {
    return d.getElementById(id)
  }
  var inview = function (el) {
    el.classList.add('is-inview')
  }
  var anyObserverFired = false

  // The live rings: fetched after load and only when a ring scene is near, so the photo stays the LCP and the HTML lists
  // no extra script. Phones keep the photo in the hero, so there the first scene that counts is the dark one.
  if (!reduce) {
    w.addEventListener('load', function () {
      afterHydration(function () {
        var phone = w.matchMedia('(max-width: 767px)').matches
        var near = new IntersectionObserver(function (entries) {
          if (!entries.some(function (e) { return e.isIntersecting })) return
          near.disconnect()
          var s = d.createElement('script')
          s.src = '/scripts/rings.js'
          d.body.appendChild(s)
        }, { rootMargin: '600px 0px' })
        // Starting WebGL costs frames, so it waits until the hero pill has played.
        afterPill(function () {
          all(phone ? '[data-ring]:not([data-ring="hero"])' : '[data-ring]').forEach(function (el) {
            near.observe(el)
          })
        })
      })
    }, { once: true })
  }

  // SmoothScroll sets window.__hydrated and fires 'hydrated' once React has hydrated.
  function afterHydration(fn) {
    if (w.__hydrated) fn()
    else w.addEventListener('hydrated', fn, { once: true })
  }

  // Calls fn(el) once, the first time each element intersects.
  function watch(els, opts, fn) {
    var io = new IntersectionObserver(function (entries) {
      anyObserverFired = true
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          io.unobserve(e.target)
          fn(e.target)
        }
      })
    }, opts)
    els.forEach(function (el) {
      io.observe(el)
    })
  }

  // ── Hero pill: plays by itself on load (user decision, replaces legacy 361's scroll scrub and lock) ──
  // One CSS transition on transform. No scroll lock, no input handling.
  var box = byId('hero-pill-box')
  var PILL_MS = 1200
  var pillTimer = 0
  // Without the pill markup there is nothing to play.
  var done = !box
  var pillQueue = []
  function afterPill(fn) {
    if (done) fn()
    else pillQueue.push(fn)
  }

  function finishPill() {
    if (done) return
    done = true
    clearTimeout(pillTimer)
    box.style.transition = ''
    box.style.transform = 'translateX(0%)'
    box.style.willChange = 'auto'
    pillQueue.forEach(function (fn) {
      fn()
    })
  }
  // The browser's first paint can hold frames back for half a second and swallow the slide, so it starts after three
  // quick frames in a row, or after 40 frames on a machine that never gets there.
  function playPill() {
    var last = 0
    var quick = 0
    var count = 0
    requestAnimationFrame(function frame(now) {
      quick = last && now - last < 40 ? quick + 1 : 0
      last = now
      if (quick >= 3 || ++count > 40) slidePill()
      else requestAnimationFrame(frame)
    })
  }
  function slidePill() {
    if (done) return
    box.style.transition = 'transform ' + PILL_MS + 'ms cubic-bezier(0.25, 0, 0.35, 1)' // legacy's anchor easing
    box.style.transform = 'translateX(0%)'
    pillTimer = setTimeout(finishPill, PILL_MS + 50)
  }

  if (!done) {
    afterHydration(function () {
      // No 'js' class: the 3s failsafe already showed the finished pill.
      if (reduce || w.scrollY > 0 || location.hash || !root.classList.contains('js')) finishPill()
      else if (root.classList.contains('intro')) w.addEventListener('xcx:intro-done', function () { setTimeout(playPill, 300) }, { once: true })
      else setTimeout(playPill, 300)
    })
  }

  afterHydration(function () {
    // The inline head script drops the 'js' class if this flag is not set within 3s (AC-14), so a slow or failed
    // hydration ends in a plain, fully visible page.
    w.__motion = 1

    // ── Reveals (legacy 487) ───────────────────────────────────────────────
    var reveals = all('[data-aura-reveal]')
    var stack = d.querySelector('[data-stack]')
    var keepPlain = false
    function showAll() {
      reveals.forEach(inview)
    }
    // Hydration came after the failsafe: switch motion back on. What is on screen or above keeps its finished look, so
    // nothing the visitor is reading disappears, collapses or moves.
    if (!root.classList.contains('js')) {
      var reached = function (el) {
        return el && el.getBoundingClientRect().top < w.innerHeight
      }
      // Measured before anything changes.
      keepPlain = reached(stack)
      var faqOpen = reached(byId('faq'))
      var steps = d.querySelector('[data-wf]')
      if (reached(steps)) steps.classList.add('is-done')
      reveals.filter(reached).forEach(function (el) {
        inview(el)
        // A finished drawing stays finished instead of blanking and replaying.
        el.removeAttribute('data-sys')
        el.removeAttribute('data-map')
      })
      if (keepPlain) stack.classList.add('is-tall')
      if (faqOpen)
        all('.faq-trigger').forEach(function (b) {
          // One the visitor closed meanwhile stays closed.
          if (byId(b.getAttribute('aria-controls')).offsetHeight) setFaq(b, true)
        })
      root.classList.add('js')
    }
    if (reduce) {
      showAll()
    } else {
      watch(reveals, { rootMargin: '0px 0px -12% 0px' }, inview)
      // AC-14: the head script only knows this file ran. If the observer never reports, show everything.
      setTimeout(function () {
        if (!anyObserverFired) showAll()
      }, 3000)
    }

    // ── Looping scenes pause off screen ───────────────────────────────────
    // Once revealed they loop forever; off screen that is style and paint work for nothing, and under smooth scroll
    // every frame of main-thread work shows up as scroll lag. globals.css pauses an `.is-off` scene's animations.
    if (!reduce) {
      var loops = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          e.target.classList.toggle('is-off', !e.isIntersecting)
        })
      }, { rootMargin: '200px 0px' })
      all('[data-sys],[data-map]').forEach(function (el) {
        loops.observe(el)
      })
    }

    // ── Scroll progress hairline (legacy 522) and active nav link (legacy 537) ──
    // The scroll handler only reads cached numbers and writes a transform; layout is measured again when the page size changes.
    var progress = byId('xcx-progress-bar')
    var navLinks = all('[data-nav-link]')
    var navSections = navLinks.map(function (a) {
      return a.getAttribute('data-nav-section')
    })
    var maxScroll = 0
    // The pinned system scene: its first stretch opens the rings (rings.js), then each layer gets an equal share.
    var stackTop = 0
    var stackRun = 0
    var sectionTops = []
    var lastActive = null
    function measure() {
      maxScroll = root.scrollHeight - w.innerHeight
      if (stack) {
        // Pinned content taller than the screen (large text, a very short window) would be cut off: show the plain version.
        var pin = stack.querySelector('.stack-pin')
        stack.classList.remove('is-tall')
        if (keepPlain || pin.scrollHeight > pin.clientHeight + 1) stack.classList.add('is-tall')
        stackTop = stack.getBoundingClientRect().top + (w.scrollY || 0)
        // 0 when the stylesheet does not pin the scene (short windows, .is-tall).
        stackRun = getComputedStyle(pin).position === 'sticky' ? stack.offsetHeight - w.innerHeight : 0
      }
      sectionTops = navSections.map(function (id) {
        var el = byId(id)
        return el ? el.getBoundingClientRect().top + (w.scrollY || 0) : Infinity
      })
    }
    function onScroll() {
      var y = w.scrollY || 0
      if (progress && maxScroll > 0)
        progress.style.transform = 'scaleX(' + Math.min(y / maxScroll, 1).toFixed(4) + ')'
      // Only while pinned; otherwise there is no data-step, every layer stays lit and rings.js holds the open pose.
      if (stack && !stackRun) delete stack.dataset.step
      else if (stack) {
        var p = (y - stackTop) / stackRun
        var step = String(Math.max(0, Math.min(4, Math.floor((p - 0.16) / 0.2) + 1)))
        if (stack.dataset.step !== step) stack.dataset.step = step
      }
      var active = ''
      navSections.forEach(function (id, i) {
        if (sectionTops[i] - y <= 160) active = id
      })
      if (active === lastActive) return
      lastActive = active
      navLinks.forEach(function (a) {
        a.classList.toggle(
          'is-active',
          a.getAttribute('data-nav-section') === active,
        )
      })
    }
    // Fires once at start and whenever the page height changes (hint hiding, FAQ opening, images, fonts).
    new ResizeObserver(function () {
      measure()
      onScroll()
    }).observe(d.body)
    w.addEventListener('scroll', onScroll, { passive: true })
    // A height-only resize can leave the body's height alone but still change what fits.
    w.addEventListener('resize', function () {
      measure()
      onScroll()
    })
  })

  // ── FAQ accordion (legacy 598, AC-4) ───────────────────────────────────
  // One item open at a time; the open panel gets an inline max-height equal to its scrollHeight. Buttons give Enter and Space as clicks.
  function setFaq(button, open) {
    var item = button.closest('.faq-item')
    var panel = byId(button.getAttribute('aria-controls'))
    button.setAttribute('aria-expanded', open ? 'true' : 'false')
    item.classList.toggle('is-open', open)
    panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '0'
  }
  // Narrower text wraps to more lines: give an open answer its new height.
  w.addEventListener('resize', function () {
    all('.faq-trigger[aria-expanded="true"]').forEach(function (b) {
      setFaq(b, true)
    })
  })
  d.addEventListener('click', function (e) {
    var button = e.target.closest('.faq-trigger')
    if (!button) return
    var wasOpen = button.getAttribute('aria-expanded') === 'true'
    all('.faq-trigger[aria-expanded="true"]').forEach(function (b) {
      setFaq(b, false)
    })
    if (!wasOpen) setFaq(button, true)
  })

  // ── Anchors (legacy 497) ───────────────────────────────────────────────
  // cubic-bezier(.25, 0, .35, 1): x(t) = .75t - .45t^2 + .7t^3, y(t) = 3t^2 - 2t^3, solved for t with Newton steps.
  function ease(x) {
    var t = x
    for (var i = 0; i < 6; i++)
      t -=
        (0.75 * t - 0.45 * t * t + 0.7 * t * t * t - x) /
        (0.75 - 0.9 * t + 2.1 * t * t)
    return 3 * t * t - 2 * t * t * t
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]')
    if (!a) return
    // Targets below skipped sections sit at guessed heights until those render; render them all before measuring.
    root.classList.add('cv-off')
    var href = a.getAttribute('href')
    var target = href === '#' ? null : byId(href.slice(1))
    if (href !== '#' && !target) return
    e.preventDefault()
    var lenis = w.__lenis
    if (lenis) {
      lenis.scrollTo(target || 0, {
        duration: 0.8,
        easing: ease,
      })
    } else {
      w.scrollTo({
        top: target ? target.getBoundingClientRect().top + w.scrollY : 0,
        behavior: reduce ? 'auto' : 'smooth',
      })
    }
  })
})()
