/* Sitio de Lonchi: menú, pestañas, aparición al bajar, formulario y eventos de Analytics. */
(function () {
  var track = window.track || function () {};
  var sinAnimar = location.search.indexOf('noanim') > -1 || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap;
  var conGsap = !sinAnimar && !!gsap && !!window.ScrollTrigger; // GSAP viene de cdnjs; si no carga, queda la aparición simple

  /* Año del pie */
  var anio = document.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();

  /* Menú del teléfono (sin JavaScript, el menú queda visible) */
  var nav = document.querySelector('.nav');
  var boton = document.querySelector('.nav__boton');
  var menu = document.getElementById('menu');
  if (nav && boton && menu) {
    nav.classList.add('con-menu');
    boton.hidden = false;
    var cerrar = function (devolverFoco) {
      boton.setAttribute('aria-expanded', 'false');
      menu.classList.remove('abierto');
      if (devolverFoco) boton.focus();
    };
    boton.addEventListener('click', function () {
      var abrir = boton.getAttribute('aria-expanded') !== 'true';
      boton.setAttribute('aria-expanded', String(abrir));
      menu.classList.toggle('abierto', abrir);
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && boton.getAttribute('aria-expanded') === 'true') cerrar(true); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.nav')) cerrar(); });
  }

  /* Pestañas de las galerías */
  document.querySelectorAll('[data-galeria]').forEach(function (g) {
    var tabs = Array.prototype.slice.call(g.querySelectorAll('[role=tab]'));
    function elegir(tab, foco) {
      tabs.forEach(function (t) {
        var si = t === tab;
        t.setAttribute('aria-selected', String(si));
        t.tabIndex = si ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        var antes = panel.hidden;
        panel.hidden = !si;
        if (si && antes && conGsap) gsap.fromTo(panel, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .45, ease: 'power2.out', clearProps: 'transform' });
      });
      if (foco) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { elegir(t); track('gallery_tab', { tab: t.textContent.trim() }); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (e.key === 'Home') { e.preventDefault(); elegir(tabs[0], true); }
        else if (e.key === 'End') { e.preventDefault(); elegir(tabs[tabs.length - 1], true); }
        else if (n) { e.preventDefault(); elegir(tabs[(i + n + tabs.length) % tabs.length], true); }
      });
    });
  });

  /* Animación con GSAP: portada, recorrido de los pasos y aparición al bajar */
  if (conGsap) {
    gsap.registerPlugin(window.ScrollTrigger);
    var raiz = document.documentElement;
    raiz.classList.add('anima-gsap');

    // Portada: el texto sube, la pantalla aparece, el teléfono «se apoya» y las fichas saltan.
    gsap.fromTo('.portada__texto > *', { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .75, stagger: .09, ease: 'power3.out' });
    // La vitrina entra cuando se ve: en escritorio, enseguida; en el teléfono, al bajar hasta ella.
    var vitrina = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: '.vitrina', start: 'top 85%', once: true } });
    vitrina
      .fromTo('.vitrina .ventana', { autoAlpha: 0, y: 44, scale: .97 }, { autoAlpha: 1, y: 0, scale: 1, duration: .9 }, .1)
      .fromTo('.vitrina .telefono', { autoAlpha: 0, y: 90, rotation: 7 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 1.05, ease: 'back.out(1.3)' }, .4)
      .fromTo('.vitrina .ficha', { autoAlpha: 0, y: 12, scale: .8 }, { autoAlpha: 1, y: 0, scale: 1, duration: .6, stagger: .2, ease: 'back.out(1.8)' }, .9)
      .fromTo('.nota-ejemplo', { autoAlpha: 0 }, { autoAlpha: 1, duration: .6 }, 1.1)
      .call(function () {
        gsap.to('.ficha--aporte', { y: -7, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.to('.ficha--corte', { y: 6, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      });
    raiz.classList.remove('pre-anima');
    // Al bajar, el teléfono se separa un poco de la pantalla.
    gsap.to('.vitrina .telefono', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.portada', start: 'top top', end: 'bottom top', scrub: true } });

    // «Cómo funciona»: la línea avanza y cada paso se enciende al llegar.
    var pasos = gsap.utils.toArray('.paso');
    if (pasos.length) {
      var recorrido = gsap.timeline({ scrollTrigger: { trigger: '.pasos', start: 'top 80%', once: true } });
      recorrido.fromTo('.pasos', { '--avance': 0 }, { '--avance': 1, duration: 1.5, ease: 'power1.inOut' }, 0);
      pasos.forEach(function (p, i) {
        var t = i * .45;
        recorrido
          .fromTo(p, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power2.out' }, t)
          .fromTo(p.querySelector('.paso__icono'), { scale: .6 }, { scale: 1, duration: .55, ease: 'back.out(2.2)' }, t + .12)
          .call(function () { p.classList.add('activo'); }, null, t + .12);
      });
    }

    // El resto aparece al bajar, en cascada cuando entran varios a la vez.
    gsap.set('.revela:not(.paso)', { autoAlpha: 0, y: 26 });
    window.ScrollTrigger.batch('.revela:not(.paso)', {
      start: 'top 92%', once: true,
      onEnter: function (lote) { gsap.to(lote, { autoAlpha: 1, y: 0, duration: .7, stagger: .1, ease: 'power2.out', overwrite: true }); }
    });
  }

  else document.documentElement.classList.remove('pre-anima'); // sin GSAP no se espera los 3 s

  /* Aparición al bajar sin GSAP: nada queda oculto si no hay IntersectionObserver */
  if (!conGsap && !sinAnimar && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('anima');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.revela').forEach(function (el) { io.observe(el); });
  }

  /* Formulario → lead en el CRM (EspoCRM Lead Capture con reCAPTCHA v3) */
  var f = document.getElementById('formulario');
  if (f) {
    f.noValidate = true; // los mensajes de error los da el sitio, en español
    var URL_FORM = f.getAttribute('data-url');          // https://crm.tsi.com.do/api/v1/LeadCapture/form/<formId>
    var SITE_KEY = f.getAttribute('data-captcha') || ''; // clave pública de reCAPTCHA v3
    var msg = document.getElementById('formulario-msg');
    var enviar = f.querySelector('button[type=submit]');
    var captchaP;
    function conLimite(p, ms) {
      return Promise.race([p, new Promise(function (_, mal) { setTimeout(function () { mal(new Error('tiempo')); }, ms); })]);
    }
    function cargarCaptcha() {
      if (!SITE_KEY) return Promise.resolve();
      if (!captchaP) {
        captchaP = conLimite(new Promise(function (ok, mal) {
          var s = document.createElement('script');
          s.src = 'https://www.google.com/recaptcha/api.js?render=' + encodeURIComponent(SITE_KEY);
          s.onload = function () { grecaptcha.ready(ok); };
          s.onerror = function () { mal(new Error('captcha')); };
          document.head.appendChild(s);
        }), 10000).catch(function (e) { captchaP = null; throw e; }); // permite reintentar
      }
      return captchaP;
    }
    function mandar(cuerpo) {
      return cargarCaptcha().then(function () {
        return SITE_KEY ? conLimite(grecaptcha.execute(SITE_KEY, { action: 'leadCaptureSubmit' }), 10000) : '';
      }).then(function (token) {
        var h = { 'Content-Type': 'application/json' };
        if (token) h['X-Captcha-Token'] = token;
        var ctl = 'AbortController' in window ? new AbortController() : null;
        var t = ctl && setTimeout(function () { ctl.abort(); }, 15000);
        return fetch(URL_FORM, { method: 'POST', headers: h, body: JSON.stringify(cuerpo), signal: ctl && ctl.signal })
          .finally(function () { clearTimeout(t); });
      });
    }
    function decir(t, ok) { msg.textContent = t; msg.className = 'formulario__msg ' + (ok ? 'ok' : 'error'); }
    function marcar(campo, texto) {
      var id = campo.id + '-error', el = document.getElementById(id);
      if (texto) {
        if (!el) { el = document.createElement('span'); el.id = id; el.className = 'campo__error'; campo.parentNode.appendChild(el); }
        el.textContent = texto;
        campo.setAttribute('aria-invalid', 'true');
        campo.setAttribute('aria-describedby', id);
      } else {
        if (el) el.remove();
        campo.removeAttribute('aria-invalid');
        campo.removeAttribute('aria-describedby');
      }
    }
    var reglas = [
      ['nombre', function (v) { return v.length >= 2 ? '' : 'Escribe tu nombre.'; }],
      ['negocio', function (v) { return v.length >= 2 ? '' : 'Escribe el nombre de tu cocina o empresa.'; }],
      ['telefono', function (v) {
        var d = v.replace(/\D/g, '');
        return /^[0-9+()\-.\s]+$/.test(v) && d.length >= 10 && d.length <= 15 && !/^(\d)\1+$/.test(d) ? '' : 'Escribe un teléfono válido, con su código de área.';
      }],
      ['correo', function (v) { return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(v) ? '' : 'Escribe un correo válido.'; }]
    ];
    f.addEventListener('focusin', function () { track('form_start', { form_name: 'demo' }); cargarCaptcha().catch(function () {}); }, { once: true });
    reglas.forEach(function (r) { f.elements[r[0]].addEventListener('input', function () { if (this.getAttribute('aria-invalid')) marcar(this, r[1](this.value.trim())); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(f);
      if (d.get('web')) return;
      var primero = null;
      reglas.forEach(function (r) {
        var campo = f.elements[r[0]], error = r[1](campo.value.trim());
        marcar(campo, error);
        if (error && !primero) primero = campo;
      });
      if (primero) { decir('Revisa los campos marcados.'); primero.focus(); return; }
      if (!URL_FORM) { decir('El formulario todavía no está conectado. Inténtalo más tarde.'); return; }
      var nombre = d.get('nombre').trim(), tipo = d.get('tipo') || '', mensaje = (d.get('mensaje') || '').trim();
      var partes = nombre.split(/\s+/), nombrePila = partes.length > 1 ? partes.shift() : '', apellido = partes.join(' ') || nombre;
      var cuerpo = {
        firstName: nombrePila, lastName: apellido, accountName: d.get('negocio').trim(),
        phoneNumber: d.get('telefono').trim(), emailAddress: d.get('correo').trim(),
        description: 'Solicitud de demostración desde la web de Lonchi.\nSoy: ' + tipo + (mensaje ? '\n' + mensaje : '')
      };
      enviar.disabled = true;
      decir('Enviando…', true);
      mandar(cuerpo)
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          f.reset();
          track('generate_lead', { form_name: 'demo', lead_type: tipo });
          decir('¡Gracias! Recibimos tu solicitud y te escribimos pronto.', true);
        })
        .catch(function () {
          track('form_error', { form_name: 'demo' });
          decir('No pudimos enviar tu solicitud. Inténtalo de nuevo en un momento.');
        })
        .then(function () { enviar.disabled = false; });
    });
  }

  /* Eventos de Analytics (solo cuentan en lonchi.do) */
  function seccion(el) { var s = el.closest('section,header,footer'); return s ? (s.id || s.className.split(' ')[0]) : 'pagina'; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    var href = a.getAttribute('href') || '', txt = (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (href === '#contacto') return track('cta_demo_click', { link_text: txt, link_location: seccion(a) });
    if (href.indexOf('app.lonchi.do') > -1) return track('click_entrar', { link_location: seccion(a) });
    if (href === 'privacidad.html' || href === 'terminos.html') return track('legal_click', { link_text: txt });
    if (href.indexOf('tsi.com.do') > -1) return track('click_tsi', { link_location: seccion(a) });
    if (a.closest('#menu')) return track('nav_click', { link_text: txt });
  });
  document.querySelectorAll('details').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) track('faq_open', { question: d.querySelector('summary').textContent.trim() }); });
  });
  if ('IntersectionObserver' in window) {
    var visto = {};
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting && !visto[en.target.id]) { visto[en.target.id] = 1; track('view_section', { section_id: en.target.id }); } });
    }, { threshold: [0, 0.25] , rootMargin: '0px 0px -40% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { obs.observe(s); });
  }
})();
