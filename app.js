(() => {
  'use strict';
  const data = window.PORTFOLIO;
  const $ = (selector) => document.querySelector(selector);
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const e = escapeHTML;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.whatsapp-link').forEach(link => { link.href = `https://wa.me/${data.whatsapp}?text=${encodeURIComponent(data.whatsappMessage)}`; });
  $('#year').textContent = new Date().getFullYear();
  $('#personal-age').textContent = data.age;
  $('#timeline').innerHTML = data.timeline.map(([n,title,text],i) => `<details class="timeline-item" ${i === 0 ? 'open' : ''}><summary><small>${e(n)} /</small><h3>${e(title)}</h3></summary><p>${e(text)}</p></details>`).join('');
  $('#specialty-grid').innerHTML = data.specialties.map(item => `<article class="specialty-card reveal"><div class="card-top"><span class="card-icon" aria-hidden="true">${e(item.icon)}</span><span class="card-number">${e(item.n)} / 04</span></div><div class="card-tag">${e(item.tag)}</div><h3>${e(item.title)}</h3><p>${e(item.text)}</p><p class="specialty-outcome"><span>↗</span> ${e(item.outcome)}</p><details><summary>EXPLORAR COMPETÊNCIAS</summary><ul>${item.skills.map(skill => `<li>${e(skill)}</li>`).join('')}</ul></details></article>`).join('');
  $('#cases').innerHTML = data.cases.map(item => `<article class="case reveal"><div class="case-number">${e(item.number)} / CASE STUDY</div><div><div class="case-label">${e(item.label)}</div><h3>${e(item.name)}<span class="accent">.</span></h3><div class="case-subtitle">${e(item.title)}</div></div><div><p class="case-intro">${e(item.intro)}</p><details><summary>CONHECER O CASE</summary>${item.fields.map(([title,text]) => `<div class="case-field"><strong>${e(title)}</strong><p>${e(text)}</p></div>`).join('')}<p class="case-note">${e(item.note)}</p></details></div></article>`).join('');
  $('#research-principles').innerHTML = data.researchPrinciples.map(([number,title,text]) => `<article class="research-principle reveal"><span>${e(number)} / PRINCÍPIO</span><h3>${e(title)}</h3><p>${e(text)}</p></article>`).join('');
  $('#steps').innerHTML = data.steps.map(([title,text],i) => `<article class="step reveal"><span>${String(i+1).padStart(2,'0')} / 06</span><h3>${e(title)}</h3><p>${e(text)}</p></article>`).join('');
  const report = $('#report-sections');
  report.innerHTML = data.report.map(([n,title],i) => `<button type="button" data-index="${i}" aria-pressed="${i===0}"><span>${e(n)}</span> ${e(title)}</button>`).join('');
  function showReport(i) { $('#report-detail').textContent = data.report[i][2]; report.querySelectorAll('button').forEach((button,index) => button.setAttribute('aria-pressed', String(index === i))); }
  report.addEventListener('click', event => { const button = event.target.closest('button'); if (button) showReport(Number(button.dataset.index)); });
  showReport(0);

  const filters = $('#lab-filters');
  const labGrid = $('#lab-grid');
  const categories = ['Todos', ...new Set(data.videos.map(video => video.category).filter(Boolean))];
  $('#lab-status').textContent = data.videos.length ? 'EXPERIMENTOS E PESQUISAS' : 'LABORATÓRIO EM CONSTRUÇÃO';
  function safeMedia(value, external = false) {
    if (!value) return null;
    try {
      const url = new URL(value, location.href);
      if (external) return url.protocol === 'https:' && (url.hostname === 'www.youtube-nocookie.com' || url.hostname === 'player.vimeo.com') ? url.href : null;
      return url.origin === location.origin && !value.startsWith('//') ? url.href : null;
    } catch { return null; }
  }
  function renderLab(category = 'Todos') {
    filters.innerHTML = categories.map(cat => `<button type="button" aria-pressed="${cat === category}" data-category="${e(cat)}">${e(cat.toUpperCase())}</button>`).join('');
    const videos = data.videos.filter(video => category === 'Todos' || video.category === category);
    if (!videos.length) { labGrid.innerHTML = `<article class="lab-card"><div class="lab-image"><span>EM BREVE / 01</span></div><div class="lab-body"><small>ESPAÇO RESERVADO</small><h3>Pesquisa em preparação<span class="accent">.</span></h3><p>Vídeos, experimentos e demonstrações técnicas serão adicionados aqui assim que estiverem disponíveis.</p></div></article>`; return; }
    labGrid.innerHTML = videos.map((video,i) => `<article class="lab-card"><div class="lab-image" id="media-${i}">${safeMedia(video.thumbnail) ? `<img src="${e(safeMedia(video.thumbnail))}" alt="" loading="lazy">` : ''}<span>${e(video.category || 'HARDWARE LAB')}</span></div><div class="lab-body"><small>${e(video.category || 'PESQUISA')}</small><h3>${e(video.title)}</h3><p>${e(video.description)}</p><p><strong>Tecnologias:</strong> ${e(video.technologies || 'A informar')}<br><strong>Objetivo:</strong> ${e(video.objective || 'A informar')}<br><strong>Aprendizados:</strong> ${e(video.learning || 'A informar')}</p>${safeMedia(video.url, video.type === 'embed') ? `<button class="lab-play" type="button" data-video="${i}">REPRODUZIR ↗</button>` : '<small>VÍDEO EM PREPARAÇÃO</small>'}</div></article>`).join('');
    labGrid.querySelectorAll('.lab-play').forEach(button => button.addEventListener('click', () => {
      const i = Number(button.dataset.video), video = videos[i], url = safeMedia(video.url, video.type === 'embed');
      if (!url) return;
      const container = $(`#media-${i}`); container.classList.remove('lab-image');
      if (video.type === 'embed') { const frame = document.createElement('iframe'); const embedUrl = new URL(url); embedUrl.searchParams.set('autoplay', '1'); frame.src = embedUrl.href; frame.title = video.title; frame.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture'; frame.allowFullscreen = true; frame.referrerPolicy = 'strict-origin-when-cross-origin'; container.replaceChildren(frame); }
      else { const player = document.createElement('video'); player.src = url; player.controls = true; player.preload = 'metadata'; container.replaceChildren(player); player.play().catch(() => {}); }
      button.remove();
    }));
  }
  filters.addEventListener('click', event => { const button = event.target.closest('button'); if (button) renderLab(button.dataset.category); });
  renderLab();
  const menu = $('.menu-toggle'), mobile = $('#mobile-nav');
  menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); mobile.hidden = !open; });
  mobile.addEventListener('click', event => { if (event.target.closest('a')) { mobile.hidden = true; menu.setAttribute('aria-expanded','false'); menu.setAttribute('aria-label','Abrir menu'); } });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !mobile.hidden) { mobile.hidden = true; menu.setAttribute('aria-expanded','false'); menu.focus(); } });
  const terminal = $('#terminal-screen');
  const answers = {
    help: 'Comandos disponíveis: whoami, skills, projects, services, contact, clear.\nDica: curiosidade também é um comando.',
    whoami: 'Roque Perez — profissional de segurança da informação com foco em hardware hacking, engenharia social e segurança ofensiva.',
    skills: 'Hardware hacking · sistemas embarcados · engenharia social · segurança ofensiva · auditoria e consultoria.',
    projects: 'Koo — pesquisa de segurança em aplicativo.\nConfira a seção Pesquisas para mais contexto.',
    services: 'Avaliações autorizadas de segurança física, digital e humana; diagnóstico, relatórios e validação de correções.',
    contact: 'Converse pelo WhatsApp: +55 11 95388-3321. Use o botão de contato para iniciar a conversa.',
    curiosidade: 'Toda descoberta começa com uma boa pergunta. :)',
    sudo: 'Acesso à curiosidade concedido. Este terminal é apenas uma simulação local.'
  };
  function runCommand(value) { const command = value.trim().toLowerCase(); if (!command) return; if (command === 'clear') { terminal.replaceChildren(); return; } const line = document.createElement('p'); const answer = Object.hasOwn(answers, command) ? answers[command] : 'Comando não encontrado. Digite help para ver as opções.'; line.textContent = `visitor@portfolio:~$ ${command}\n${answer}`; terminal.append(line); terminal.scrollTop = terminal.scrollHeight; }
  $('#terminal-form').addEventListener('submit', event => { event.preventDefault(); const input = $('#terminal-input'); runCommand(input.value); input.value = ''; });
  $('.terminal-shortcuts').addEventListener('click', event => { const button = event.target.closest('[data-command]'); if (button) runCommand(button.dataset.command); });
  const artArea = $('.hero-art');
  const modes = {physical:'Dispositivos, circuitos e sistemas embarcados.',human:'Pessoas, processos e cultura de segurança.',digital:'Aplicações, redes e infraestrutura.'};
  $('.art-modes').addEventListener('click', event => { const button = event.target.closest('[data-mode]'); if (!button) return; const mode = button.dataset.mode; artArea.dataset.mode = mode; $('#art-mode-description').textContent = modes[mode]; document.querySelectorAll('.art-modes button').forEach(item => item.setAttribute('aria-pressed', String(item === button))); artArea.classList.remove('mode-change'); void artArea.offsetWidth; artArea.classList.add('mode-change'); });
  const progress = $('#progress-bar');
  function updateProgress() { const max = document.documentElement.scrollHeight - innerHeight; progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`; }
  addEventListener('scroll', updateProgress, {passive:true}); updateProgress();
  if ('IntersectionObserver' in window && !reduced.matches) { document.documentElement.classList.add('js-ready'); const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), {threshold:.08}); document.querySelectorAll('.reveal').forEach(el => observer.observe(el)); }
  if (matchMedia('(pointer:fine)').matches && !reduced.matches) {
    const art = $('.art-frame'), area = $('.hero-art');
    area.addEventListener('pointermove', event => { const rect = area.getBoundingClientRect(), x=(event.clientX-rect.left)/rect.width-.5, y=(event.clientY-rect.top)/rect.height-.5; art.style.transform = `rotateX(${15-y*22}deg) rotateY(${-12+x*26}deg) rotateZ(${-2+x*4}deg)`; });
    area.addEventListener('pointerleave', () => { art.style.transform = ''; });
    document.querySelectorAll('.specialty-card').forEach(card => { card.addEventListener('pointermove', event => { const r=card.getBoundingClientRect(); card.style.transform=`perspective(1000px) rotateX(${((event.clientY-r.top)/r.height-.5)*-3}deg) rotateY(${((event.clientX-r.left)/r.width-.5)*3}deg)`; }); card.addEventListener('pointerleave', () => {card.style.transform='';}); });
  }
  const canvas = $('#network');
  if (canvas && !reduced.matches) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width, height, spacing, frame = 0;
      const pointer = {x:0,y:0,active:false};
      const resize = () => {
        width = innerWidth; height = innerHeight;
        const ratio = Math.min(devicePixelRatio || 1, 2);
        canvas.width = width * ratio; canvas.height = height * ratio;
        ctx.setTransform(ratio,0,0,ratio,0,0);
        spacing = Math.max(width < 600 ? 92 : 108, Math.sqrt(width * height / 160));
      };
      // Cada célula mantém a mesma posição no documento ao entrar e sair da tela.
      const random = (x,y,seed) => { const value=Math.sin(x*127.1+y*311.7+seed*74.7)*43758.5453; return value-Math.floor(value); };
      const draw = (time = performance.now()) => {
        ctx.clearRect(0,0,width,height);
        const points = [];
        const top = scrollY;
        const firstRow = Math.floor(top / spacing) - 3;
        const lastRow = Math.ceil((top + height) / spacing) + 3;
        const lastColumn = Math.ceil(width / spacing) + 2;
        for(let row=firstRow; row<=lastRow; row++) for(let column=-2; column<=lastColumn; column++) {
          const a=random(column,row,1), b=random(column,row,2), phase=random(column,row,3)*Math.PI*2;
          let x=column*spacing+(a-.5)*spacing*.6+Math.sin(time*.0003+phase)*5;
          let y=row*spacing+(b-.5)*spacing*.6-top+Math.cos(time*.0003+phase)*5;
          const distance=pointer.active ? Math.hypot(x-pointer.x,y-pointer.y) : Infinity;
          if(distance < 170 && distance > 1) { const force=(1-distance/170)*26; x+=(x-pointer.x)/distance*force; y+=(y-pointer.y)/distance*force; }
          points.push({x,y,distance,row});
        }
        points.forEach((p,i) => {
          const distance = p.distance;
          ctx.fillStyle = distance < 170 ? 'rgba(81,174,255,.8)' : 'rgba(81,174,255,.35)';
          ctx.beginPath(); ctx.arc(p.x,p.y,distance < 170 ? 2 : 1.2,0,Math.PI*2); ctx.fill();
          if(distance < 170) { ctx.strokeStyle=`rgba(81,174,255,${(1-distance/170)*.52})`; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(pointer.x,pointer.y); ctx.lineTo(p.x,p.y); ctx.stroke(); }
          for(let j=i+1;j<points.length;j++) { const q=points[j]; if(q.row-p.row>Math.ceil((182+spacing*.6)/spacing)) break; const dx=p.x-q.x,dy=p.y-q.y; if(Math.abs(dx)>130||Math.abs(dy)>130) continue; const d=Math.hypot(dx,dy); if(d<130) { const active=Math.min(distance,q.distance)<180; ctx.strokeStyle=`rgba(126,195,255,${(1-d/130)*(active ? .42 : .13)})`; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke(); } }
        });
        frame=requestAnimationFrame(draw);
      };
      const updatePointer = (x,y) => { pointer.x=x; pointer.y=y; pointer.active=true; };
      addEventListener('pointermove',event => { if(event.pointerType !== 'touch') updatePointer(event.clientX,event.clientY); },{passive:true});
      addEventListener('pointerout',event => { if(!event.relatedTarget) pointer.active=false; },{passive:true});
      addEventListener('touchstart',event => { const t=event.touches[0]; if(t) updatePointer(t.clientX,t.clientY); },{passive:true});
      addEventListener('touchmove',event => { const t=event.touches[0]; if(t) updatePointer(t.clientX,t.clientY); },{passive:true});
      addEventListener('touchend',() => { pointer.active=false; },{passive:true});
      addEventListener('touchcancel',() => { pointer.active=false; },{passive:true});
      addEventListener('resize',resize,{passive:true});
      document.addEventListener('visibilitychange',()=>{ if(document.hidden){cancelAnimationFrame(frame);frame=0;}else if(!frame){draw();} });
      resize(); draw();
    }
  }
})();
