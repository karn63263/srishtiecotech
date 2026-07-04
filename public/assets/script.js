// API base — same origin (backend serves the frontend), so relative paths work
// both in local dev and in production.
const API_BASE = '';

// ---------- Theme toggle ----------
(function initTheme(){
  const stored = localStorage.getItem('srishti-theme');
  if(stored) document.documentElement.setAttribute('data-theme', stored);

  document.addEventListener('DOMContentLoaded', function(){
    const btn = document.getElementById('themeToggle');
    if(!btn) return;
    btn.addEventListener('click', function(){
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('srishti-theme', next);
    });
  });
})();

// ---------- Ambient background animation ----------
(function initBackground(){
  document.addEventListener('DOMContentLoaded', function(){
    const field = document.createElement('div');
    field.className = 'bg-field';
    const blobs = [
      {top:'8%',  left:'6%',  size:220, dur:'22s'},
      {top:'55%', left:'85%', size:280, dur:'28s'},
      {top:'78%', left:'12%', size:180, dur:'19s'},
      {top:'20%', left:'70%', size:150, dur:'24s'},
    ];
    blobs.forEach(b=>{
      const s = document.createElement('span');
      s.style.top = b.top; s.style.left = b.left;
      s.style.width = b.size+'px'; s.style.height = b.size+'px';
      s.style.animationDuration = b.dur;
      field.appendChild(s);
    });
    const rings = [
      {top:'30%', left:'88%', size:340, dur:'60s'},
      {top:'85%', left:'70%', size:220, dur:'48s'},
    ];
    rings.forEach(r=>{
      const ring = document.createElement('span');
      ring.className='ring';
      ring.style.top = r.top; ring.style.left = r.left;
      ring.style.width = r.size+'px'; ring.style.height = r.size+'px';
      ring.style.animationDuration = r.dur;
      field.appendChild(ring);
    });
    document.body.prepend(field);
  });
})();

// ---------- Scroll reveal engine ----------
(function initReveal(){
  document.addEventListener('DOMContentLoaded', function(){
    const targets = document.querySelectorAll('.reveal, .reveal-stagger');
    if(!targets.length) return;
    if(!('IntersectionObserver' in window)){
      targets.forEach(t => t.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold:0.14, rootMargin:'0px 0px -60px 0px' });
    targets.forEach(t => io.observe(t));
  });
})();

// ---------- Animated counters (trust strip) ----------
(function initCounters(){
  document.addEventListener('DOMContentLoaded', function(){
    const els = document.querySelectorAll('[data-count-to]');
    if(!els.length) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function animate(el){
      const to = parseFloat(el.dataset.countTo);
      const prefix = el.dataset.countPrefix || '';
      const suffix = el.dataset.countSuffix || '';
      const decimals = el.dataset.countDecimals ? parseInt(el.dataset.countDecimals, 10) : 0;
      if(reduceMotion || !isFinite(to)){
        el.textContent = prefix + to.toFixed(decimals) + suffix;
        return;
      }
      const dur = 1400;
      const start = performance.now();
      function tick(now){
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = to * eased;
        el.textContent = prefix + val.toFixed(decimals) + suffix;
        if(p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    if(!('IntersectionObserver' in window)){
      els.forEach(animate);
      return;
    }
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold:0.6 });
    els.forEach(el => io.observe(el));
  });
})();

// ---------- Hero — looping muted background video, with an ambient canvas
// that sits behind it at all times (so the hero never looks unfinished if a
// video file hasn't been dropped in yet at assets/video/hero-bg.mp4). ----------
(function initHeroMedia(){
  document.addEventListener('DOMContentLoaded', function(){
    const wrap = document.getElementById('heroMedia');
    if(!wrap) return;

    // Ambient canvas — soft drifting particles, always rendered.
    const canvas = wrap.querySelector('canvas');
    if(canvas){
      const ctx = canvas.getContext('2d');
      let w, h, dpr = Math.min(window.devicePixelRatio || 1, 2);
      function resize(){
        const rect = wrap.getBoundingClientRect();
        w = rect.width; h = rect.height;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr,0,0,dpr,0,0);
      }
      window.addEventListener('resize', resize);
      resize();

      const particles = Array.from({length:26}, () => ({
        x: Math.random(), y: Math.random(),
        r: 1 + Math.random()*2.4,
        vx: (Math.random()-0.5)*0.00018,
        vy: -0.00012 - Math.random()*0.00022,
      }));

      function isDark(){ return (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark'; }
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      function draw(){
        if(!w || !h){ requestAnimationFrame(draw); return; }
        ctx.clearRect(0,0,w,h);
        const dark = isDark();
        const bg = dark ? '#0B1512' : '#F7F5EF';
        const glow = dark ? 'rgba(217,168,92,0.16)' : 'rgba(169,118,43,0.10)';
        ctx.fillStyle = bg;
        ctx.fillRect(0,0,w,h);
        const g = ctx.createRadialGradient(w*0.72,h*0.3,0,w*0.72,h*0.3,w*0.6);
        g.addColorStop(0, glow);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fillRect(0,0,w,h);

        particles.forEach(p=>{
          p.x += p.vx; p.y += p.vy;
          if(p.y < -0.05){ p.y = 1.05; p.x = Math.random(); }
          if(p.x < -0.05) p.x = 1.05;
          if(p.x > 1.05) p.x = -0.05;
          ctx.beginPath();
          ctx.arc(p.x*w, p.y*h, p.r, 0, Math.PI*2);
          ctx.fillStyle = dark ? 'rgba(244,239,227,0.35)' : 'rgba(28,43,36,0.22)';
          ctx.fill();
        });
        if(!reduceMotion) requestAnimationFrame(draw);
      }
      draw();
    }

    // Real video layer — muted, looped, autoplaying, laid over the canvas.
    // Point src at assets/video/hero-bg.mp4 (client to supply final footage);
    // if it's missing or autoplay is blocked, the canvas above remains visible.
    const video = wrap.querySelector('video');
    if(video){
      video.addEventListener('loadeddata', ()=> video.classList.add('is-ready'));
      video.addEventListener('error', ()=> video.style.display = 'none');
      const playPromise = video.play();
      if(playPromise && playPromise.catch) playPromise.catch(()=>{ /* autoplay blocked — canvas fallback stays visible */ });
    }
  });
})();

// ---------- Mobile nav + active link ----------
(function initNav(){
  document.addEventListener('DOMContentLoaded', function(){
    const toggle = document.getElementById('mobileToggle');
    const nav = document.getElementById('primaryNav');
    if(toggle && nav){
      toggle.addEventListener('click', ()=> nav.classList.toggle('open'));
    }
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('nav.primary-nav a[data-page]').forEach(a=>{
      if(a.dataset.page === path) a.classList.add('active');
    });
  });
})();

// ---------- FAQ accordion ----------
(function initFaq(){
  document.addEventListener('DOMContentLoaded', function(){
    document.querySelectorAll('.faq-item').forEach(item => {
      const q = item.querySelector('.faq-q');
      const a = item.querySelector('.faq-a');
      if(!q) return;
      q.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach(o => {
          o.classList.remove('open');
          o.querySelector('.faq-a').style.maxHeight = null;
        });
        if(!isOpen){
          item.classList.add('open');
          a.style.maxHeight = a.scrollHeight + 'px';
        }
      });
    });
  });
})();

// ---------- Contact form -> real backend ----------
(function initForm(){
  document.addEventListener('DOMContentLoaded', function(){
    const form = document.getElementById('contactForm');
    if(!form) return;
    form.addEventListener('submit', async function(e){
      e.preventDefault();
      const status = document.getElementById('formStatus');
      const btn = form.querySelector('button[type="submit"]');
      const payload = {
        name: document.getElementById('cf-name').value.trim(),
        company: document.getElementById('cf-company').value.trim(),
        email: document.getElementById('cf-email').value.trim(),
        phone: document.getElementById('cf-phone').value.trim(),
        category: document.getElementById('cf-category').value,
        message: document.getElementById('cf-message').value.trim(),
      };
      if(!payload.name || !payload.email){
        status.textContent = 'Please fill in your name and email.';
        status.className = 'form-status show err';
        return;
      }
      btn.disabled = true;
      const originalLabel = btn.innerHTML;
      btn.innerHTML = 'Sending…';
      try{
        const res = await fetch(API_BASE + '/api/contact', {
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify(payload)
        });
        const data = await res.json();
        if(res.ok){
          status.textContent = "Thanks — your message has been received. We'll respond within one working day.";
          status.className = 'form-status show ok';
          form.reset();
        } else {
          status.textContent = data.error || 'Something went wrong. Please try WhatsApp or email instead.';
          status.className = 'form-status show err';
        }
      }catch(err){
        status.textContent = "Couldn't reach the server. Please try WhatsApp or email instead.";
        status.className = 'form-status show err';
      }finally{
        btn.disabled = false;
        btn.innerHTML = originalLabel;
      }
    });
  });
})();

// ---------- Registration form -> real backend (separate from general contact) ----------
(function initRegisterForm(){
  document.addEventListener('DOMContentLoaded', function(){
    const form = document.getElementById('registerForm');
    if(!form) return;

    // Toggle visual "checked" state on the waste-category chips
    form.querySelectorAll('.check-chip input[type="checkbox"]').forEach(cb=>{
      const chip = cb.closest('.check-chip');
      const sync = ()=> chip.classList.toggle('checked', cb.checked);
      cb.addEventListener('change', sync);
      sync();
    });

    form.addEventListener('submit', async function(e){
      e.preventDefault();
      const status = document.getElementById('regStatus');
      const btn = form.querySelector('button[type="submit"]');

      const categories = Array.from(form.querySelectorAll('input[name="wasteCategory"]:checked')).map(c => c.value);
      const entity = document.getElementById('rf-entity').value;
      const quantity = document.getElementById('rf-quantity').value.trim();
      const gstin = document.getElementById('rf-gstin').value.trim();
      const message = document.getElementById('rf-message').value.trim();

      const payload = {
        name: document.getElementById('rf-name').value.trim(),
        company: document.getElementById('rf-company').value.trim(),
        email: document.getElementById('rf-email').value.trim(),
        phone: document.getElementById('rf-phone').value.trim(),
        category: 'EPR Registration',
        message: [
          `New EPR registration request (${entity || 'entity type not specified'}).`,
          categories.length ? `Waste categories: ${categories.join(', ')}.` : '',
          quantity ? `Estimated annual quantity: ${quantity}.` : '',
          gstin ? `GSTIN: ${gstin}.` : '',
          message ? `Notes: ${message}` : ''
        ].filter(Boolean).join(' ')
      };

      if(!payload.name || !payload.email){
        status.textContent = 'Please fill in your name and email.';
        status.className = 'form-status show err';
        return;
      }

      btn.disabled = true;
      const originalLabel = btn.innerHTML;
      btn.innerHTML = 'Submitting…';
      try{
        const res = await fetch(API_BASE + '/api/contact', {
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify(payload)
        });
        const data = await res.json();
        if(res.ok){
          status.textContent = "Thanks — your registration request has been received. A compliance advisor will reach out within one working day with next steps.";
          status.className = 'form-status show ok';
          form.reset();
          form.querySelectorAll('.check-chip.checked').forEach(c => c.classList.remove('checked'));
        } else {
          status.textContent = data.error || 'Something went wrong. Please try WhatsApp or email instead.';
          status.className = 'form-status show err';
        }
      }catch(err){
        status.textContent = "Couldn't reach the server. Please try WhatsApp or email instead.";
        status.className = 'form-status show err';
      }finally{
        btn.disabled = false;
        btn.innerHTML = originalLabel;
      }
    });
  });
})();

// ---------- Chatbot -> real backend, with local fallback ----------
(function initChatbot(){
  const FALLBACK = "I don't have a confident answer for that yet — but our compliance team will. WhatsApp us at +91 90029 57257 or email rajib@srishtiecotech.com and we'll respond within one working day.";

  document.addEventListener('DOMContentLoaded', function(){
    const launcher = document.createElement('button');
    launcher.className = 'chat-launcher';
    launcher.setAttribute('aria-label','Open chat assistant');
    launcher.innerHTML = '💬';

    const panel = document.createElement('div');
    panel.className = 'chat-panel';
    panel.innerHTML = `
      <div class="chat-head">
        <div><strong>Srishti Assistant</strong><span>Usually replies instantly</span></div>
        <button class="chat-close" aria-label="Close chat">✕</button>
      </div>
      <div class="chat-body" id="chatBody">
        <div class="chat-msg bot">Hello! I can answer common questions about EPR registration, credits, audits, ESG advisory, and how to reach us. What would you like to know?</div>
      </div>
      <div class="chat-quick">
        <button data-q="What is EPR?">What is EPR?</button>
        <button data-q="How long does registration take?">Timelines</button>
        <button data-q="How do I contact you?">Contact</button>
      </div>
      <div class="chat-input-row">
        <input type="text" id="chatInput" placeholder="Type your question…" />
        <button id="chatSend">Send</button>
      </div>
    `;

    document.body.appendChild(launcher);
    document.body.appendChild(panel);

    function toggle(open){ panel.classList.toggle('open', open); }
    launcher.addEventListener('click', ()=> toggle(!panel.classList.contains('open')));
    panel.querySelector('.chat-close').addEventListener('click', ()=> toggle(false));

    const body = panel.querySelector('#chatBody');
    function addMsg(text, who){
      const m = document.createElement('div');
      m.className = 'chat-msg ' + who;
      m.textContent = text;
      body.appendChild(m);
      body.scrollTop = body.scrollHeight;
    }

    async function handleQuery(q){
      if(!q.trim()) return;
      addMsg(q, 'user');
      try{
        const res = await fetch(API_BASE + '/api/chat', {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ message: q })
        });
        const j = await res.json();
        addMsg((j && j.reply) || FALLBACK, 'bot');
      }catch(err){
        addMsg(FALLBACK, 'bot');
      }
    }

    panel.querySelectorAll('.chat-quick button').forEach(b=>{
      b.addEventListener('click', ()=> handleQuery(b.dataset.q));
    });

    const input = panel.querySelector('#chatInput');
    panel.querySelector('#chatSend').addEventListener('click', ()=>{
      handleQuery(input.value); input.value='';
    });
    input.addEventListener('keydown', (e)=>{
      if(e.key === 'Enter'){ handleQuery(input.value); input.value=''; }
    });
  });
})();

// ---------- Contact page: animated recycling-loop visual (replaces stock video) ----------
(function initEcoVisual(){
  document.addEventListener('DOMContentLoaded', function(){
    const canvas = document.getElementById('ecoCanvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize(){
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    window.addEventListener('resize', resize);
    resize();

    // Materials orbiting inward and converging into the recycling loop —
    // a stand-in "generated visual" for the recycling process, since the
    // brief calls for something recycling-themed here instead of a stock clip.
    const items = [
      {label:'Battery', angle:0},
      {label:'E-waste', angle:Math.PI*2/6},
      {label:'Plastic', angle:Math.PI*4/6},
      {label:'Tyre', angle:Math.PI*6/6},
      {label:'Metal', angle:Math.PI*8/6},
      {label:'Paper', angle:Math.PI*10/6},
    ];

    function isDark(){
      return (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark';
    }

    let t = 0;
    function draw(){
      t += 0.006;
      ctx.clearRect(0,0,w,h);
      const cx = w/2, cy = h/2;
      const dark = isDark();
      const copper = dark ? '#D9A85C' : '#A9762B';
      const sage = dark ? '#7FA08D' : '#5C7568';
      const lineCol = dark ? 'rgba(244,239,227,0.14)' : 'rgba(28,43,36,0.16)';
      const radius = Math.min(w,h)*0.32;

      // orbit ring
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI*2);
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1;
      ctx.stroke();

      // three curved recycling arrows around the core
      for(let i=0;i<3;i++){
        const a0 = t*1.1 + i*(Math.PI*2/3);
        ctx.beginPath();
        ctx.arc(cx, cy, radius*0.42, a0, a0 + 1.7, false);
        ctx.strokeStyle = copper;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        // arrow head
        const ex = cx + Math.cos(a0+1.7)*radius*0.42;
        const ey = cy + Math.sin(a0+1.7)*radius*0.42;
        const dirx = -Math.sin(a0+1.7), diry = Math.cos(a0+1.7);
        ctx.beginPath();
        ctx.moveTo(ex,ey);
        ctx.lineTo(ex - dirx*7 - diry*5, ey - diry*7 + dirx*5);
        ctx.lineTo(ex - dirx*7 + diry*5, ey - diry*7 - dirx*5);
        ctx.closePath();
        ctx.fillStyle = copper;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // orbiting material nodes converging toward the loop
      items.forEach((it, idx)=>{
        const pulse = (Math.sin(t*2 + idx) + 1)/2; // 0..1
        const orbitR = radius + 34 - pulse*14;
        const ang = it.angle + t*0.5;
        const x = cx + Math.cos(ang)*orbitR;
        const y = cy + Math.sin(ang)*orbitR;

        ctx.beginPath();
        ctx.arc(x,y, 5 + pulse*2, 0, Math.PI*2);
        ctx.fillStyle = sage;
        ctx.globalAlpha = 0.55 + pulse*0.35;
        ctx.fill();
        ctx.globalAlpha = 1;

        // connecting line fading toward the core
        const grad = ctx.createLinearGradient(x,y,cx,cy);
        grad.addColorStop(0, sage);
        grad.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.moveTo(x,y);
        ctx.lineTo(cx + Math.cos(ang)*radius*0.5, cy + Math.sin(ang)*radius*0.5);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.5;
        ctx.stroke();
        ctx.globalAlpha = 1;
      });

      // core mark
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI*2);
      ctx.fillStyle = copper;
      ctx.fill();

      requestAnimationFrame(draw);
    }
    draw();
  });
})();
