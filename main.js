(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const pages = $$('main section');
  const menu = $('#menu'),
    nav = $('#nav'),
    modal = $('dialog'),
    next = $('#advance');
  const links = $$('#nav a');
  // A camada colorida permanece sem filtros, inclusive durante a transição.
  const portrait = $('.portrait');
  const mono = portrait.querySelector('img').cloneNode(false);
  mono.alt = '';
  mono.className = 'mono';
  mono.setAttribute('aria-hidden', 'true');
  portrait.append(mono);
  const showColor = () => portrait.classList.add('in-color');
  const hideColor = () => portrait.classList.remove('in-color');
  portrait.addEventListener('pointerenter', showColor);
  portrait.addEventListener('pointermove', showColor);
  portrait.addEventListener('pointerleave', hideColor);
  portrait.addEventListener('pointercancel', hideColor);
  window.addEventListener('blur', hideColor);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const moving = () => !reduce.matches && !document.body.classList.contains('paused');
  const arrow = '<svg class="up" aria-hidden="true"><use href="#arrow"/></svg>';
  let current = 0,
    lockedUntil = 0,
    sound;
  const projects = [
    {
      id: 'doaconnect',
      title: 'Doaconnect',
      type: ['Projeto escolar · KD Solutions', 'School project · KD Solutions'],
      role: [
        'Participei do desenvolvimento e da publicação do guia de doações de São José do Rio Preto com a equipe da KD Solutions.',
        'I helped the KD Solutions team build and publish a donation directory for São José do Rio Preto.',
      ],
      result: [
        'Quem vai doar pode filtrar os locais pelo tipo de item, conferir necessidades urgentes e traçar a rota até a instituição no mapa.',
        'Donors can filter locations by item, check urgent needs and get directions to the organization on a map.',
      ],
      stack: 'HTML, CSS, JavaScript, Vercel',
      site: 'https://doaconnect.vercel.app/',
      repo: 'https://github.com/andredourado08/Doaconnect',
    },
    {
      id: 'quem',
      title: 'Quem Faz',
      type: ['Plataforma de serviços · Projeto pessoal', 'Local services directory · Personal project'],
      role: [
        'Criei o cadastro, a autenticação e os perfis de profissionais. Implementei duas versões da plataforma, uma com TypeScript e Cloudflare Workers e outra com PHP e MySQL.',
        'I built the registration, sign-in and professional profiles. I implemented the platform twice, first with TypeScript and Cloudflare Workers and then with PHP and MySQL.',
      ],
      result: [
        'Clientes pesquisam por cidade e profissão. Cada prestador decide quando publicar o perfil e pode enviar um currículo sem deixá-lo exposto na busca.',
        'Clients can search by city and trade. Professionals control when their profiles appear and can upload a résumé that stays out of public search results.',
      ],
      stack: 'TypeScript, Cloudflare Workers, D1, R2, PHP, MySQL',
    },
    {
      id: 'fama',
      title: 'Fama Eletromotores',
      type: ['Catálogo industrial · KD Solutions', 'Industrial catalog · KD Solutions'],
      role: [
        'Trabalhei com a equipe da KD no desenvolvimento do site e do catálogo de motores, bombas e redutores da Fama.',
        'I worked with the KD team to develop Fama’s website and catalog of motors, pumps and gear reducers.',
      ],
      result: [
        'O cliente compara fotos e especificações antes de pedir um orçamento. O botão do produto já inclui o modelo escolhido na mensagem de WhatsApp.',
        'Customers can compare photos and specifications before requesting a quote. The product button adds the selected model to the WhatsApp message.',
      ],
      stack: 'WhatsApp, Vercel',
      site: 'https://www.famaeletromotores.com.br/',
      repo: 'https://github.com/kdsolutions2026/Fama-Eletromotores',
    },
    {
      id: 'becker',
      title: 'Salão Becker',
      type: ['Site e loja · KD Solutions', 'Website and online store · KD Solutions'],
      role: [
        'Participei do desenvolvimento do site do salão com a equipe da KD. Nosso trabalho reuniu a apresentação dos serviços e a loja no mesmo site.',
        'I worked with the KD team on the salon website. Together we brought the service directory and online store into one place.',
      ],
      result: [
        'O visitante conhece a equipe, consulta a galeria, solicita um agendamento pelo WhatsApp e pode reunir produtos no carrinho.',
        'Visitors can meet the team, browse the gallery, request an appointment on WhatsApp and add products to a cart.',
      ],
      stack: 'HTML, CSS, JavaScript, TypeScript, Cloudflare D1',
      site: 'https://salaobecker.com.br/',
      repo: 'https://github.com/kdsolutions2026/Sal-o-BECKER',
    },
    {
      id: 'rayanni',
      title: 'Rayanni',
      type: ['Galeria de arte · KD Solutions', 'Art gallery · KD Solutions'],
      role: [
        'Desenvolvi com a equipe da KD a galeria virtual da Rayanni, que combina o portfólio de arte com um catálogo de peças à venda.',
        'I helped the KD team build Rayanni’s online gallery, combining her art portfolio with a catalog of pieces for sale.',
      ],
      result: [
        'O visitante explora telas e ilustrações e escolhe as peças no catálogo. O carrinho organiza o pedido em uma mensagem para a artista no WhatsApp.',
        'Visitors can explore paintings and illustrations and select pieces from the catalog. The cart turns their order into a WhatsApp message for the artist.',
      ],
      stack: 'HTML, CSS, JavaScript',
      site: 'https://rayanni.com.br/',
      repo: 'https://github.com/kdsolutions2026/Rayanni',
    },
    {
      id: 'kd',
      title: 'KD Solutions',
      type: ['Site institucional · KD Solutions', 'Company website · KD Solutions'],
      role: [
        'Desenvolvi páginas responsivas com a equipe da empresa que cofundei. Trabalhei na integração do formulário de contato e na configuração da publicação.',
        'I built responsive pages with the team at the company I co-founded. I also worked on the contact form integration and deployment setup.',
      ],
      result: [
        'O site apresenta os trabalhos e serviços da KD. Quando o visitante pede um orçamento, uma função na Vercel encaminha a solicitação por e-mail para a equipe.',
        'The website presents our services and past work. When a visitor requests a quote, a Vercel function forwards the inquiry to our team by email.',
      ],
      stack: 'JavaScript, GSAP, Vercel, Resend',
      site: 'https://kdsolutionsweb.com.br/',
      repo: 'https://github.com/kdsolutions2026/KD-Solutions',
    },
  ];

  const root = document.documentElement;
  const preference = {
    read(key) {
      try {
        return localStorage.getItem('ad.' + key);
      } catch {
        return null;
      }
    },
    save(key, value) {
      try {
        localStorage.setItem('ad.' + key, value);
      } catch {}
    },
  };
  const langParam = new URLSearchParams(location.search).get('lang');
  let en = (langParam || preference.read('language')) === 'en';
  const tr = (pt, english) => (en ? english : pt);
  const language = $('#language'),
    theme = $('#theme');
  const translationNodes = [...$$('[data-en]'), ...$('#history').content.querySelectorAll('[data-en]')];
  const originals = translationNodes.map((el) => el.textContent);
  const metaTranslations = [
    [
      'name="description"',
      'Portfolio of André Zardini Dourado, a software developer and co-founder of KD Solutions in São José do Rio Preto, Brazil.',
    ],
    ['property="og:locale"', 'en_US'],
    ['property="og:title"', 'André Dourado — Software developer'],
    [
      'property="og:description"',
      'Selected work, experience and contact details for André Dourado, co-founder of KD Solutions.',
    ],
    ['property="og:image:alt"', 'André Dourado, software developer'],
  ].map(([selector, value]) => {
    const node = $('meta[' + selector + ']');
    return [node, node.content, value];
  });
  function label(element, value) {
    element.setAttribute('aria-label', value);
    element.title = value;
  }
  function refreshTheme() {
    const light = root.dataset.theme === 'light';
    const value = light
      ? tr('Ativar modo escuro', 'Switch to dark mode')
      : tr('Ativar modo claro', 'Switch to light mode');
    label(theme, value);
    $('meta[name="theme-color"]').content = light ? '#f5f5f2' : '#0b0b0c';
    window.dispatchEvent(new Event('scenechange'));
  }
  theme.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    preference.save('theme', root.dataset.theme);
    refreshTheme();
  };
  function refreshNext() {
    next.lastElementChild.textContent =
      current === pages.length - 1
        ? tr('Voltar ao início', 'Back to top')
        : current === 0
          ? tr('Role para explorar', 'Scroll to explore')
          : links[current + 1].textContent;
  }
  function refreshSettings() {
    $('#sound').title =
      $('#sound').getAttribute('aria-pressed') === 'true'
        ? tr('Desativar som', 'Mute sound')
        : tr('Ativar som', 'Enable sound');
    $('.motion-control').textContent = document.body.classList.contains('paused')
      ? tr('Retomar animações', 'Resume animations')
      : tr('Pausar animações', 'Pause animations');
    menu.firstChild.nodeValue = nav.inert ? 'Menu ' : tr('Fechar ', 'Close ');
  }
  function setLanguage() {
    root.lang = en ? 'en' : 'pt-BR';
    document.title = 'André Dourado — ' + tr('Desenvolvedor de software', 'Software developer');
    metaTranslations.forEach(([node, pt, english]) => (node.content = tr(pt, english)));
    language.lang = tr('en', 'pt-BR');
    language.textContent = tr('EN', 'PT');
    label(language, tr('Switch to English', 'Mudar para português'));
    translationNodes.forEach((el, i) => (el.textContent = tr(originals[i], el.dataset.en)));
    $('.brand').setAttribute('aria-label', tr('André Dourado, início', 'André Dourado, home'));
    $('#sound').setAttribute('aria-label', tr('Som de navegação', 'Navigation sounds'));
    label($('.download'), tr('Baixar currículo em PDF', 'Download résumé in Portuguese (PDF)'));
    label($('#clipboard'), tr('Copiar e-mail', 'Copy email address'));
    label($('.close'), tr('Fechar', 'Close'));
    $('.controls').setAttribute('aria-label', tr('Navegação entre telas', 'Section navigation'));
    $('.progress nav').setAttribute('aria-label', tr('Progresso', 'Progress'));
    nav.setAttribute('aria-label', tr('Seções', 'Sections'));
    $('.email span').textContent = '';
    ticks.forEach((tick, i) => label(tick, links[i].textContent));
    preview.setAttribute('aria-label', tr('Abrir ', 'Open ') + $('.row.on').textContent);
    refreshNext();
    refreshSettings();
    refreshTheme();
  }
  language.onclick = () => {
    en = !en;
    const code = en ? 'en' : 'pt';
    preference.save('language', code);
    const url = new URL(location.href);
    url.searchParams.set('lang', code);
    try {
      history.replaceState(null, '', url);
    } catch {}
    setLanguage();
  };

  function chime(tone = 0) {
    if (!sound || $('#sound').getAttribute('aria-pressed') !== 'true') return;
    const osc = sound.createOscillator(),
      gain = sound.createGain(),
      at = sound.currentTime;
    osc.frequency.value = [293.66, 369.99, 440, 554.37, 659.25][tone];
    gain.gain.setValueAtTime(0.001, at);
    gain.gain.exponentialRampToValueAtTime(0.045, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.26);
    osc.connect(gain).connect(sound.destination);
    osc.start(at);
    osc.stop(at + 0.28);
  }
  $('#sound').onclick = function () {
    const enabled = this.getAttribute('aria-pressed') === 'false';
    if (enabled) {
      sound ??= new AudioContext();
      sound.resume();
    }
    this.setAttribute('aria-pressed', String(enabled));
    refreshSettings();
    chime(3);
  };
  $('.motion-control').onclick = function () {
    const paused = document.body.classList.toggle('paused');
    this.setAttribute('aria-pressed', String(paused));
    refreshSettings();
    window.dispatchEvent(new Event('scenechange'));
  };

  function showMenu(open) {
    nav.inert = !open;
    $('main').inert = $('.controls').inert = open;
    menu.setAttribute('aria-expanded', String(open));
    refreshSettings();
    if (open) links[current].focus({ preventScroll: true });
    else menu.focus({ preventScroll: true });
    window.dispatchEvent(new Event('scenechange'));
  }
  menu.onclick = () => {
    showMenu(nav.inert);
    chime(1);
  };
  links.forEach((link) => {
    const tick = document.createElement('a');
    tick.href = link.hash;
    tick.setAttribute('aria-label', link.textContent);
    tick.title = link.textContent;
    $('.progress nav').append(tick);
  });
  const ticks = $$('.progress a');

  function enter(page, first, direction) {
    if (!moving()) return;
    const ease = 'cubic-bezier(.22,.76,.18,1)';
    const elements = page.querySelectorAll(
      '.intro h1 span,.intro p,.actions,.about > *, .dev-copy > *, .work h2,.row,#preview,.contact > *',
    );
    elements.forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: 'translateY(' + direction * (first ? 54 : 32) + 'px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 700, delay: (first ? 280 : 310) + i * 47, easing: ease, fill: 'backwards' },
      );
    });
    page.querySelectorAll('.skills span').forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: 'translateX(' + (i < 5 ? -150 : 150) + 'px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 600, delay: 370 + (i % 5) * 69, fill: 'backwards', easing: ease },
      );
    });
    if (page === pages[0]) {
      $('.sculpture').animate(
        [
          { opacity: 0, transform: 'scale(.65) rotate(-24deg)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 1150, delay: first ? 240 : 180, easing: ease, fill: 'backwards' },
      );
    }
  }
  function go(index, { first = false, history = true } = {}) {
    if (index < 0 || index >= pages.length) return;
    if (modal.open) modal.close();
    if (!nav.inert) showMenu(false);
    if (index === current && !first) return;
    const previous = pages[current],
      page = pages[index],
      direction = Math.sign(index - current) || 1;
    const animate = moving() && !first;
    current = index;
    lockedUntil = performance.now() + (animate ? 820 : 240);
    for (const animation of $('main').getAnimations({ subtree: true })) animation.cancel();
    pages.forEach((p, n) => {
      p.inert = n !== index;
      p.classList.toggle('active', n === index);
      for (const link of [links[n], ticks[n]]) {
        if (n === index) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
    });
    page.scrollTop = 0;
    if (animate) {
      const timing = { duration: 820, easing: 'cubic-bezier(.72,0,.16,1)' };
      previous.animate(
        [
          { visibility: 'visible', opacity: 1, transform: 'none' },
          {
            visibility: 'visible',
            opacity: 0,
            transform: 'translateX(' + -direction * 92 + '%) scale(.89)',
          },
        ],
        timing,
      );
      page.animate(
        [
          { transform: 'translateX(' + direction * 100 + '%)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        timing,
      );
    }
    enter(page, first, direction);
    $('#current').textContent = String(index + 1).padStart(2, '0');
    const last = index === pages.length - 1;
    next.classList.toggle('return', last);
    refreshNext();
    if (!first) {
      if (history) window.history.pushState(null, '', '#' + page.id);
      page.focus({ preventScroll: true });
      chime(index);
    }
    window.dispatchEvent(new Event('scenechange'));
  }
  const fromHash = () =>
    Math.max(
      0,
      pages.findIndex((p) => '#' + p.id === location.hash),
    );
  window.addEventListener('hashchange', () => go(fromHash(), { history: false }));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    go(pages.findIndex((p) => '#' + p.id === a.hash));
  });
  next.onclick = () => go((current + 1) % pages.length);

  function innerScroll(direction) {
    const p = pages[current];
    return direction > 0 ? p.scrollTop + p.clientHeight < p.scrollHeight - 2 : p.scrollTop > 2;
  }
  let lastWheel = 0,
    delta = 0;
  window.addEventListener(
    'wheel',
    (e) => {
      if (!nav.inert || modal.open || e.ctrlKey) return;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (innerScroll(Math.sign(d)) && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) return;
      e.preventDefault();
      const now = performance.now(),
        gap = now - lastWheel;
      lastWheel = now;
      if (gap > 150 || delta * d < 0) delta = 0;
      if (now < lockedUntil) {
        delta = 0;
        return;
      }
      delta += e.deltaMode ? d * 32 : d;
      if (Math.abs(delta) >= 38) {
        go(current + Math.sign(delta));
        delta = 0;
      }
    },
    { passive: false },
  );
  let start;
  window.addEventListener(
    'touchstart',
    (e) => {
      start =
        e.touches.length === 1 && nav.inert && !modal.open
          ? { touch: e.touches[0], scroll: pages[current].scrollTop }
          : null;
    },
    { passive: true },
  );
  window.addEventListener(
    'touchend',
    (e) => {
      if (
        !start ||
        performance.now() < lockedUntil ||
        modal.open ||
        !nav.inert ||
        window.visualViewport?.scale > 1
      )
        return;
      const x = start.touch.clientX - e.changedTouches[0].clientX,
        y = start.touch.clientY - e.changedTouches[0].clientY;
      const horizontal = Math.abs(x) > Math.abs(y),
        distance = horizontal ? x : y;
      if (
        Math.abs(distance) > 46 &&
        (horizontal ||
          (!innerScroll(Math.sign(y)) && Math.abs(pages[current].scrollTop - start.scroll) < 3))
      )
        go(current + Math.sign(distance));
      start = null;
    },
    { passive: true },
  );
  document.addEventListener('keydown', (e) => {
    if (modal.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!nav.inert) {
      if (e.key === 'Escape') showMenu(false);
      return;
    }
    if (e.key === ' ' && e.target.closest('button,a')) return;
    const steps = {
      ArrowDown: 1,
      ArrowRight: 1,
      PageDown: 1,
      ' ': e.shiftKey ? -1 : 1,
      ArrowUp: -1,
      ArrowLeft: -1,
      PageUp: -1,
      Home: -current,
      End: pages.length - 1 - current,
    };
    if (!Object.hasOwn(steps, e.key)) return;
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' '].includes(e.key) && innerScroll(steps[e.key]))
      return;
    e.preventDefault();
    if (!e.repeat) go(current + steps[e.key]);
  });

  function detail(html) {
    $('article').innerHTML = html;
    modal.showModal();
    modal.scrollTop = 0;
    chime(4);
  }
  $('.close').onclick = () => modal.close();
  modal.onclick = (e) => {
    if (e.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      modal.close();
  };
  $('#story').onclick = () => detail($('#history').innerHTML);
  function showProject(p) {
    const external = (url, label) =>
      url
        ? '<a class="btn pill" target="_blank" rel="noopener" href="' +
          url +
          '">' +
          label +
          arrow +
          '</a>'
        : '';
    detail(`
      <h2 id="detail-title">${p.title}<b>.</b></h2>
      <small>${tr(...p.type)}</small>
     <h3>${tr('Minha contribuição', 'My contribution')}</h3>
     <p>${tr(...p.role)}</p>
      <img width="1280" height="${p.id === 'kd' || p.id === 'becker' ? 800 : 809}" src="assets/projetos/${p.id}.webp" alt="${tr('Página inicial de ' + p.title, p.title + ' homepage')}">
      <h3>${tr('Resultado', 'Outcome')}</h3>
      <p>${tr(...p.result)}</p>
      <h3>${p.id === 'fama' ? tr('Integração e hospedagem', 'Integration and hosting') : tr('Tecnologias', 'Technologies')}</h3>
      <p>${p.stack}</p>
      <div class="links">${external(p.site, tr('Visitar site', 'Visit site'))}${external(p.repo, tr('Ver código', 'View code'))}${!p.site ? external('assets/projetos/' + p.id + '.webp', tr('Ampliar prévia', 'Enlarge preview')) : ''}</div>`);
  }
  const preview = $('#preview');
  projects.forEach((p) => {
    const row = document.createElement('button'),
      img = new Image();
    row.className = 'row';
    row.innerHTML = p.title + arrow;
    img.sizes = '(max-aspect-ratio: 1/1) 87vw, 44vw';
    img.srcset = 'assets/projetos/' + p.id + '-p.webp 640w, assets/projetos/' + p.id + '.webp 1280w';
    img.src = 'assets/projetos/' + p.id + '.webp';
    img.width = 1280;
    img.height = p.id === 'kd' || p.id === 'becker' ? 800 : 809;
    img.alt = '';
    preview.append(img);
    $('#list').append(row);
    function select() {
      $$('.gallery .on').forEach((el) => el.classList.remove('on'));
      row.classList.add('on');
      img.classList.add('on');
      preview.setAttribute('aria-label', tr('Abrir ', 'Open ') + p.title);
      preview.onclick = () => showProject(p);
    }
    row.onfocus = select;
    row.onpointerenter = select;
    row.onclick = () => {
      select();
      showProject(p);
    };
  });
  $('.row').onfocus();
  let clear;
  $('#clipboard').onclick = async () => {
    const mail = $('.email a'),
      status = $('.email span');
    try {
      await navigator.clipboard.writeText(mail.textContent);
      status.textContent = tr('E-mail copiado!', 'Email copied!');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(mail);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      status.textContent = tr(
        'Selecione Copiar para salvar o e-mail.',
        'Choose Copy to save the email address.',
      );
    }
    clearTimeout(clear);
    clear = setTimeout(() => (status.textContent = ''), 3000);
  };
  setLanguage();
  go(fromHash(), { first: true });
  document.documentElement.dataset.ready = 'true';
  if (moving() && !location.hash) {
    const logo = $('.brand'),
      r = logo.getBoundingClientRect();
    const center =
      'translate(' +
      (innerWidth / 2 - r.left - r.width / 2) +
      'px,' +
      (innerHeight / 2 - r.top - r.height / 2) +
      'px) scale(2.2)';
    logo.animate(
      [
        { transform: center, opacity: 0 },
        { transform: center, opacity: 1, offset: 0.28 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 960, easing: 'cubic-bezier(.67,0,.14,1)' },
    );
    for (const el of [$('.tools'), $('.controls')])
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, delay: 530, fill: 'backwards' });
  }
})();
