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
      id: 'kd',
      title: 'KD Solutions',
      category: ['Institucional', 'Company'],
      type: ['Site institucional · KD Solutions', 'Company website · KD Solutions'],
      challenge: [
        'Quem conhece a KD pelo site precisa de um canal direto para pedir um orçamento.',
        'Visitors need a direct way to request a quote from KD.',
      ],
      role: [
        'Desenvolvi páginas responsivas com a equipe da empresa que cofundei. Trabalhei na integração do formulário de contato e na configuração da publicação.',
        'I built responsive pages with the team at the company I co-founded. I also worked on the contact form integration and deployment setup.',
      ],
      solution: [
        'Uma função na Vercel valida os dados e envia a mensagem pelo Resend. O endereço do cliente vai no campo de resposta, e a chave do serviço fica no servidor.',
        'A Vercel function validates the request and sends it through Resend. The customer’s address goes in the reply-to field and the API key stays on the server.',
      ],
      result: [
        'A equipe recebe o pedido por e-mail e pode responder ao cliente na mesma conversa.',
        'The team receives each request by email and can reply to the customer in the same thread.',
      ],
      stack: 'JavaScript, GSAP, Vercel, Resend',
      site: 'https://kdsolutionsweb.com.br/',
      repo: 'https://github.com/kdsolutions2026/KD-Solutions',
    },
    {
      id: 'fama',
      title: 'Fama Eletromotores',
      category: ['Catálogo', 'Catalog'],
      type: ['Catálogo industrial · KD Solutions', 'Industrial catalog · KD Solutions'],
      challenge: [
        'Motores, bombas e redutores podem parecer iguais nas fotos. O comprador precisa comparar as especificações e pedir o modelo certo.',
        'Motors, pumps and gearboxes can look alike in photos. Buyers need to compare specifications and request the right model.',
      ],
      role: [
        'Trabalhei com a equipe da KD no desenvolvimento do site e do catálogo de motores, bombas e redutores da Fama.',
        'I worked with the KD team to develop Fama’s website and catalog of motors, pumps and gear reducers.',
      ],
      solution: [
        'A busca combina a categoria com as especificações do catálogo. O botão de orçamento inclui o modelo selecionado na mensagem de WhatsApp.',
        'Search matches categories and specifications against the catalog. The quote button includes the selected model in the WhatsApp message.',
      ],
      result: [
        'O comprador confere os dados técnicos no site e inicia a conversa com o vendedor sem precisar redigitar o modelo.',
        'Buyers can review specifications and start a conversation with sales without retyping the model.',
      ],
      stack: 'Next.js, React, TypeScript, WhatsApp, Vercel',
      site: 'https://www.famaeletromotores.com.br/',
      repo: 'https://github.com/kdsolutions2026/Fama-Eletromotores',
    },
    {
      id: 'becker',
      title: 'Salão Becker',
      category: ['Loja virtual', 'Online store'],
      type: ['Site e loja · KD Solutions', 'Website and online store · KD Solutions'],
      challenge: [
        'O salão precisava reunir agendamentos e vendas no mesmo site. Na loja, repetir uma tentativa de pagamento não deveria gerar uma segunda cobrança.',
        'The salon needed bookings and shopping in one place. Retrying a payment should not charge the customer twice.',
      ],
      role: [
        'Participei do desenvolvimento do site do salão com a equipe da KD. Nosso trabalho reuniu a apresentação dos serviços e a loja no mesmo site.',
        'I worked with the KD team on the salon website. Together we brought the service directory and online store into one place.',
      ],
      solution: [
        'A loja registra o pedido no Cloudflare D1 antes de chamar o Mercado Pago. Se a mesma tentativa se repetir, o sistema reutiliza a chave que identifica o pagamento.',
        'The checkout saves a pending order in Cloudflare D1 before calling Mercado Pago. It reuses the same idempotency key when a payment attempt is retried.',
      ],
      result: [
        'O cliente pode agendar pelo WhatsApp ou comprar produtos. A loja associa as notificações de pagamento ao pedido original.',
        'Customers can book via WhatsApp or buy products. The shop matches payment notifications to the original order.',
      ],
      stack: 'JavaScript, TypeScript, Cloudflare Workers, D1, Mercado Pago',
      site: 'https://salaobecker.com.br/',
      repo: 'https://github.com/kdsolutions2026/Sal-o-BECKER',
    },
    {
      id: 'rayanni',
      title: 'Rayanni',
      category: ['Galeria', 'Gallery'],
      type: ['Galeria de arte · KD Solutions', 'Art gallery · KD Solutions'],
      challenge: [
        'A artista queria expor seu trabalho e receber pedidos de várias peças em uma única conversa.',
        'The artist wanted to showcase her work and receive orders for several pieces in a single conversation.',
      ],
      role: [
        'Desenvolvi com a equipe da KD a galeria virtual da Rayanni, que combina o portfólio de arte com um catálogo de peças à venda.',
        'I helped the KD team build Rayanni’s online gallery, combining her art portfolio with a catalog of pieces for sale.',
      ],
      solution: [
        'O carrinho salva a seleção no navegador com localStorage. Na hora do pedido, o site transforma a lista de peças em uma mensagem de WhatsApp.',
        'The cart saves selections in the browser using localStorage. At checkout, the website turns the list into a WhatsApp message.',
      ],
      result: [
        'O visitante pode explorar outras páginas sem perder a seleção e enviar todas as peças escolhidas para a artista de uma vez.',
        'Visitors can browse other pages without losing their selection and send the whole order to the artist at once.',
      ],
      stack: 'HTML, CSS, JavaScript',
      site: 'https://rayanni.com.br/',
      repo: 'https://github.com/kdsolutions2026/Rayanni',
    },
    {
      id: 'quem',
      title: 'Quem Faz',
      category: ['Serviços locais', 'Local services'],
      type: ['Projeto pessoal · Demonstração interativa', 'Personal project · Interactive demo'],
      challenge: [
        'Como comparar prestadores de serviços em São José do Rio Preto antes de pedir um orçamento?',
        'How can people in São José do Rio Preto compare local service providers before requesting a quote?',
      ],
      role: [
        'Desenvolvi a busca por serviço e região, os perfis e a comparação de até três profissionais. Também criei os fluxos de favoritos, conversa e pedido de orçamento.',
        'I built search by service and area, professional profiles and a tool to compare up to three providers. I also designed the flows for saving favorites, chatting and requesting quotes.',
      ],
      solution: [
        'Na demonstração, os filtros ficam no endereço da página para que a busca possa ser compartilhada. O navegador guarda os favoritos e as comparações no localStorage.',
        'In the demo, the URL stores search filters so visitors can share a search. The browser saves favorites and comparisons in localStorage.',
      ],
      result: [
        'O visitante compara preços e disponibilidade e simula uma conversa. O cadastro e os pedidos funcionam só no navegador. Use dados fictícios para testar.',
        'Visitors can compare prices and availability and try a simulated conversation. Registration and requests run only in the browser. Use sample data to try the demo.',
      ],
      stack: 'HTML, CSS, JavaScript, Web Storage, Vercel',
      site: 'https://quem-faz-tau.vercel.app/',
      repo: 'https://github.com/andredourado08/quem_faz',
    },
    {
      id: 'doaconnect',
      title: 'Doaconnect',
      category: ['Impacto social', 'Social impact'],
      type: ['Projeto escolar · KD Solutions', 'School project · KD Solutions'],
      challenge: [
        'Quem vai doar precisa descobrir qual instituição aceita o item e como chegar até lá.',
        'Donors need to find an organization that accepts their item and get directions.',
      ],
      role: [
        'Participei do desenvolvimento e da publicação do guia de doações de São José do Rio Preto com a equipe da KD Solutions.',
        'I helped the KD Solutions team build and publish a donation directory for São José do Rio Preto.',
      ],
      solution: [
        'A busca combina filtros por tipo de doação com pesquisa por texto. O site trata os acentos antes de comparar os termos para encontrar variações da mesma palavra.',
        'The search combines donation categories with free text. It normalizes accented characters before matching terms.',
      ],
      result: [
        'Quem vai doar pode filtrar os locais pelo tipo de item, conferir necessidades urgentes e traçar a rota até a instituição no mapa.',
        'Donors can filter locations by item, check urgent needs and get directions to the organization on a map.',
      ],
      stack: 'HTML, CSS, JavaScript, Vercel',
      site: 'https://doaconnect.vercel.app/',
      repo: 'https://github.com/andredourado08/Doaconnect',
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
  // Mantém o mesmo controle e o estado do som ao mudar de tamanho.
  const compact = matchMedia('(max-width: 700px)');
  const soundButton = $('#sound');
  function placeSound() {
    if (compact.matches) $('.preferences').prepend(soundButton);
    else menu.before(soundButton);
  }
  compact.addEventListener('change', placeSound);
  placeSound();
  function refreshSettings() {
    $('#sound').title =
      $('#sound').getAttribute('aria-pressed') === 'true'
        ? tr('Desativar som', 'Mute sound')
        : tr('Ativar som', 'Enable sound');
    soundButton.dataset.label =
      soundButton.getAttribute('aria-pressed') === 'true'
        ? tr('Som ligado', 'Sound on')
        : tr('Som desligado', 'Sound off');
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
    const resume = $('.download');
    resume.href = tr('assets/curriculo-andre-dourado.pdf', 'assets/andre-dourado-resume-en.pdf');
    resume.download = tr('Andre-Dourado-CV.pdf', 'Andre-Zardini-Dourado-Resume-EN.pdf');
    resume.hreflang = root.lang;
    label(resume, tr('Baixar currículo em PDF', 'Download CV in English (PDF)'));
    label($('#clipboard'), tr('Copiar e-mail', 'Copy email address'));
    label($('.close'), tr('Fechar', 'Close'));
    $('.controls').setAttribute('aria-label', tr('Navegação entre telas', 'Section navigation'));
    $('.progress nav').setAttribute('aria-label', tr('Progresso', 'Progress'));
    nav.setAttribute('aria-label', tr('Seções', 'Sections'));
    $('.email span').textContent = '';
    ticks.forEach((tick, i) => label(tick, links[i].textContent));
    $$('.row small').forEach((el, i) => (el.textContent = tr(...projects[i].category)));
    preview.setAttribute('aria-label', tr('Abrir ', 'Open ') + $('.row.on span').textContent);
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
      '.intro h1 span,.intro p,.actions,.about > *, .dev-copy > *, .stack > div, .dev > .pill, .work h2,.row,#preview,.contact > *',
    );
    elements.forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: 'translateY(' + direction * (first ? 54 : 32) + 'px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 590, delay: (first ? 200 : 240) + i * 36, easing: ease, fill: 'backwards' },
      );
    });
    if (page === pages[0]) {
      $('.sculpture').animate(
        [
          { opacity: 0, transform: 'scale(.91) rotate(-6deg)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 950, delay: first ? 240 : 180, easing: ease, fill: 'backwards' },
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
      <div class="links">${external(p.site, tr('Visitar site', 'Visit site'))}${external(p.repo, tr('Ver código', 'View code'))}${!p.site ? external('assets/projetos/' + p.id + '.webp', tr('Ampliar prévia', 'Enlarge preview')) : ''}</div>
      <h3>${tr('Desafio', 'Challenge')}</h3>
      <p>${tr(...p.challenge)}</p>
      <h3>${tr('Minha contribuição', 'My contribution')}</h3>
      <p>${tr(...p.role)}</p>
      <img width="1280" height="${p.id === 'kd' || p.id === 'becker' ? 800 : 809}" src="assets/projetos/${p.id}.webp" alt="${tr('Página inicial de ' + p.title, p.title + ' homepage')}">
      <h3>${tr('Solução técnica', 'Technical approach')}</h3>
      <p>${tr(...p.solution)}</p>
      <h3>${tr('Resultado', 'Outcome')}</h3>
      <p>${tr(...p.result)}</p>
      <h3>${tr('Tecnologias', 'Technologies')}</h3>
      <p>${p.stack}</p>`);
  }
  const preview = $('#preview');
  projects.forEach((p) => {
    const row = document.createElement('button'),
      img = new Image();
    row.className = 'row';
    row.innerHTML = '<span>' + p.title + '</span><small></small>' + arrow;
    row.setAttribute('aria-haspopup', 'dialog');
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
    row.onpointerenter = (event) => {
      if (event.pointerType !== 'touch') select();
    };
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
