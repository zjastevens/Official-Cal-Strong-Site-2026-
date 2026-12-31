/**
 * Atlas Widget — Cal Strong Athletics helper bear.
 *
 * A single, self-contained chat widget that injects its own styles and markup
 * so it can be dropped onto any page with one <script> tag. It is fully
 * namespaced (all classes are prefixed `aw-` and it lives inside #atlas-widget)
 * so it never collides with page styles, and it removes any older Atlas chatbot
 * markup at load so a page never shows two bots.
 *
 * The mascot is animated: the toggle button and chat header play a looping
 * video of Atlas, the button gently bobs, and a greeting tooltip waves the
 * visitor over a few seconds after the page settles.
 */
(function () {
  'use strict';

  if (window.__atlasWidgetLoaded) return;
  window.__atlasWidgetLoaded = true;

  var LEAD_WIDGET_SRC = 'https://lead-widget.iclasspro.com/widget/lead-widget.js';
  var LEAD_WIDGET_ORG = 'csagymnastics';
  var LEAD_WIDGET_ID = 'hwtzgpbjlonf';

  function hasLeadWidgetMounted() {
    return !!(
      document.querySelector('[id^="lcw-widget-container-"]') ||
      (window.LeadCaptureWidget &&
        window.LeadCaptureWidget.widgets &&
        window.LeadCaptureWidget.widgets[LEAD_WIDGET_ID])
    );
  }

  function loadLeadWidget(onFallback) {
    if (window.__calStrongLeadWidgetLoaded) return true;
    window.__calStrongLeadWidgetLoaded = true;

    var script = document.createElement('script');
    script.src = LEAD_WIDGET_SRC;
    script.defer = true;
    script.setAttribute('lcw-org-code', LEAD_WIDGET_ORG);
    script.setAttribute('lcw-widget-id', LEAD_WIDGET_ID);

    var fallbackTimer = setTimeout(function () {
      if (!hasLeadWidgetMounted()) onFallback();
    }, 6000);

    script.onload = function () {
      setTimeout(function () {
        if (hasLeadWidgetMounted()) {
          document.documentElement.classList.add('lead-widget-active');
        } else {
          onFallback();
        }
        clearTimeout(fallbackTimer);
      }, 1600);
    };

    script.onerror = function () {
      clearTimeout(fallbackTimer);
      onFallback();
    };

    document.head.appendChild(script);
    return true;
  }

  // --- Resolve asset paths relative to this script so it works from the site
  //     root (index.html) and from /pages/ subpages alike. ----------------------
  function resolveBase() {
    var cur = document.currentScript;
    if (!cur) {
      var scripts = document.getElementsByTagName('script');
      for (var i = scripts.length - 1; i >= 0; i--) {
        if (/atlas-widget\.js(\?|$)/.test(scripts[i].src)) { cur = scripts[i]; break; }
      }
    }
    var src = cur ? cur.src : '';
    // strip ".../js/atlas-widget.js" down to the site-relative base ".../"
    return src.replace(/js\/atlas-widget\.js(\?.*)?$/, '');
  }

  var BASE = resolveBase();
  var VIDEO     = BASE + 'images/atlas/atlas-video.webm';
  var VIDEO_MP4 = BASE + 'images/atlas/atlas-video.mp4';
  var LOGO = BASE + 'images/logo.png';
  var AVATAR = BASE + 'images/atlas/atlas-avatar.png';

  // --- Styles -----------------------------------------------------------------
  var CSS = [
    '#atlas-widget{--aw-green:#2d8c3c;--aw-bright:#3aab4a;--aw-dark:#1e6b2a;--aw-bg:#0a0a0a;--aw-panel:#111;--aw-panel2:#181818;--aw-text:#f0f0f0;font-family:"Barlow",system-ui,-apple-system,Segoe UI,Roboto,sans-serif}',
    '#atlas-widget *{box-sizing:border-box}',

    /* Toggle button */
    '.aw-toggle{position:fixed;bottom:28px;right:28px;z-index:100000;width:84px;height:84px;border-radius:50%;border:3px solid var(--aw-green);background:#fff;isolation:isolate;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 30px rgba(45,140,60,.35);overflow:hidden;clip-path:circle(50% at 50% 50%);padding:0;animation:aw-pulse 2.6s ease-in-out infinite,aw-bob 3.4s ease-in-out infinite;transition:transform .3s}',
    '.aw-toggle:hover{transform:scale(1.08)}',
    '.aw-toggle.aw-open{animation:none}',
    '.aw-toggle video,.aw-toggle img.aw-fallback{position:absolute;inset:-18%;width:136%;height:136%;object-fit:cover;object-position:50% 16%;mix-blend-mode:multiply;filter:contrast(1.12) brightness(1.08);transition:opacity .3s,transform .3s}',
    '.aw-toggle.aw-open video,.aw-toggle.aw-open img.aw-fallback{opacity:0;transform:scale(.5)}',
    '.aw-toggle .aw-x{position:absolute;opacity:0;transform:rotate(-90deg) scale(.5);transition:all .3s;color:var(--aw-green);z-index:2}',
    '.aw-toggle.aw-open .aw-x{opacity:1;transform:rotate(0) scale(1)}',
    '.aw-toggle::after{content:"";position:absolute;top:5px;right:5px;width:14px;height:14px;background:var(--aw-bright);border-radius:50%;border:2px solid #fff;z-index:3;transition:opacity .3s}',
    '.aw-toggle.aw-open::after{opacity:0}',
    '@keyframes aw-pulse{0%,100%{box-shadow:0 6px 30px rgba(45,140,60,.35),0 0 0 0 rgba(45,140,60,.30)}50%{box-shadow:0 6px 30px rgba(45,140,60,.35),0 0 0 12px rgba(45,140,60,0)}}',
    '@keyframes aw-bob{0%,100%{translate:0 0}50%{translate:0 -6px}}',

    /* Greeting tooltip */
    '.aw-greet{position:fixed;bottom:52px;right:124px;z-index:99999;background:var(--aw-panel);color:var(--aw-text);border:1px solid rgba(45,140,60,.4);padding:10px 14px;border-radius:14px 14px 4px 14px;font-size:.82rem;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:200px;opacity:0;transform:translateX(12px) scale(.9);pointer-events:none;transition:all .35s cubic-bezier(.34,1.56,.64,1)}',
    '.aw-greet.aw-show{opacity:1;transform:translateX(0) scale(1);pointer-events:auto}',
    '.aw-greet b{color:var(--aw-bright)}',

    /* Chat panel */
    '.aw-chat{position:fixed;bottom:112px;right:28px;z-index:99999;width:390px;max-width:calc(100vw - 40px);height:560px;max-height:calc(100vh - 150px);background:var(--aw-panel);border-radius:20px;border:1px solid rgba(45,140,60,.25);box-shadow:0 24px 70px rgba(0,0,0,.55);display:flex;flex-direction:column;overflow:hidden;transform:translateY(24px) scale(.95);opacity:0;pointer-events:none;transition:transform .38s cubic-bezier(.34,1.56,.64,1),opacity .25s}',
    '.aw-chat.aw-visible{transform:translateY(0) scale(1);opacity:1;pointer-events:all}',

    /* Header */
    '.aw-head{background:linear-gradient(135deg,var(--aw-panel2),#162616);padding:15px 18px;display:flex;align-items:center;gap:12px;border-bottom:1px solid rgba(45,140,60,.18);flex-shrink:0}',
    '.aw-av{width:46px;height:46px;border-radius:12px;background:#fff;isolation:isolate;border:2px solid var(--aw-green);flex-shrink:0;position:relative;overflow:hidden}',
    '.aw-av video,.aw-av img{position:absolute;inset:-18%;width:136%;height:136%;object-fit:cover;object-position:50% 16%;mix-blend-mode:multiply;filter:contrast(1.12) brightness(1.08)}',
    '.aw-av::after{content:"";position:absolute;bottom:-2px;right:-2px;width:12px;height:12px;background:var(--aw-bright);border-radius:50%;border:2px solid var(--aw-panel2)}',
    '.aw-hi h3{margin:0;font-family:"Bebas Neue","Barlow",sans-serif;font-size:1.25rem;letter-spacing:2px;line-height:1;color:#fff;font-weight:700}',
    '.aw-hi p{margin:3px 0 0;font-size:.7rem;color:var(--aw-bright);font-weight:600}',
    '.aw-badge{margin-left:auto;background:rgba(45,140,60,.14);border:1px solid rgba(45,140,60,.3);border-radius:8px;padding:3px 10px;font-size:.58rem;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--aw-bright)}',

    /* Messages */
    '.aw-msgs{flex:1;overflow-y:auto;padding:18px 14px;display:flex;flex-direction:column;gap:12px;scrollbar-width:thin;scrollbar-color:rgba(45,140,60,.3) transparent}',
    '.aw-msgs::-webkit-scrollbar{width:6px}.aw-msgs::-webkit-scrollbar-thumb{background:rgba(45,140,60,.4);border-radius:3px}',
    '.aw-msg{display:flex;gap:8px;max-width:88%;animation:aw-in .32s ease-out forwards;opacity:0}',
    '@keyframes aw-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}',
    '.aw-msg.aw-bot{align-self:flex-start}.aw-msg.aw-user{align-self:flex-end;flex-direction:row-reverse}',
    '.aw-mav{width:28px;height:28px;border-radius:8px;flex-shrink:0;margin-top:2px;overflow:hidden;border:1px solid rgba(45,140,60,.3)}',
    '.aw-mav img{width:100%;height:100%;object-fit:cover}',
    '.aw-msg.aw-user .aw-mav{display:none}',
    '.aw-bub{padding:11px 15px;border-radius:14px;font-size:.87rem;line-height:1.55}',
    '.aw-msg.aw-bot .aw-bub{background:#222;border:1px solid rgba(255,255,255,.05);color:#d8d8d8;border-bottom-left-radius:4px}',
    '.aw-msg.aw-user .aw-bub{background:linear-gradient(135deg,var(--aw-green),var(--aw-dark));color:#fff;border-bottom-right-radius:4px;font-weight:500}',
    '.aw-bub a{color:var(--aw-bright);text-decoration:underline}',

    /* Typing */
    '.aw-ti{display:flex;gap:4px;padding:13px 16px;align-items:center}',
    '.aw-ti span{width:7px;height:7px;background:var(--aw-green);border-radius:50%;animation:aw-tb 1.2s ease-in-out infinite}',
    '.aw-ti span:nth-child(2){animation-delay:.15s}.aw-ti span:nth-child(3){animation-delay:.3s}',
    '@keyframes aw-tb{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-5px);opacity:1}}',

    /* Quick replies */
    '.aw-qa{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px;flex-shrink:0}',
    '.aw-qb{background:rgba(45,140,60,.08);border:1px solid rgba(45,140,60,.22);color:var(--aw-bright);font-size:.75rem;font-weight:600;padding:6px 13px;border-radius:18px;cursor:pointer;transition:all .2s;font-family:inherit}',
    '.aw-qb:hover{background:rgba(45,140,60,.2);border-color:var(--aw-green)}',

    /* Input */
    '.aw-in{padding:12px 14px;border-top:1px solid rgba(255,255,255,.05);background:rgba(0,0,0,.3);display:flex;align-items:center;gap:8px;flex-shrink:0}',
    '.aw-in input{flex:1;background:var(--aw-panel2);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:11px 16px;color:var(--aw-text);font-size:.87rem;font-family:inherit;outline:none}',
    '.aw-in input::placeholder{color:#555}.aw-in input:focus{border-color:rgba(45,140,60,.45)}',
    '.aw-send{width:42px;height:42px;border-radius:12px;background:var(--aw-green);border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s;flex-shrink:0}',
    '.aw-send:hover{background:var(--aw-bright);transform:scale(1.05)}.aw-send svg{width:18px;height:18px;fill:#fff}',
    '.aw-foot{text-align:center;padding:7px;font-size:.58rem;color:#3a3a3a;letter-spacing:1px;text-transform:uppercase;font-weight:600}.aw-foot span{color:var(--aw-green)}',

    /* Mobile */
    '@media(max-width:480px){.aw-chat{width:calc(100vw - 16px);right:8px;bottom:96px;height:calc(100vh - 120px)}.aw-toggle{width:60px;height:60px;bottom:18px;right:16px}.aw-greet{right:88px;bottom:34px}}',

    /* Reduced motion */
    '@media(prefers-reduced-motion:reduce){.aw-toggle{animation:none}.aw-chat,.aw-msg,.aw-greet{transition:opacity .2s}}',

    /* Mobile: mix-blend-mode on video breaks iOS Safari GPU compositor —
       swap to the static avatar instead; desktop video is untouched. */
    '@media(max-width:768px){' +
    '.aw-toggle video{display:none!important}' +
    '.aw-toggle .aw-fallback{display:block!important;mix-blend-mode:normal;filter:none;inset:0;width:100%;height:100%;object-position:50% 10%}' +
    '}'
  ].join('');

  // --- Mascot media: always create a video element, then force-play it after
  //     DOM insertion. If the browser blocks autoplay (or can't decode WebM),
  //     the .play() promise rejects and we swap to the avatar fallback image. --
  function mascotMedia(extraClass) {
    // WebM for Chrome/Android; MP4 for iOS Safari (which does not support WebM).
    // autoplay + muted + playsinline is required for inline autoplay on all platforms.
    return (
      '<video class="' + extraClass + '" autoplay muted loop playsinline webkit-playsinline ' +
      'onerror="this.style.display=\'none\';var f=this.nextElementSibling;if(f)f.style.display=\'block\'">' +
      '<source src="' + VIDEO + '" type="video/webm">' +
      '<source src="' + VIDEO_MP4 + '" type="video/mp4">' +
      '</video>' +
      '<img class="aw-fallback" src="' + AVATAR + '" alt="Atlas" style="display:none">'
    );
  }

  function forcePlayVideos(root) {
    var videos = root.querySelectorAll('video');
    for (var i = 0; i < videos.length; i++) {
      (function (v) {
        v.muted = true;
        var p = v.play();
        if (p && typeof p.then === 'function') {
          p.catch(function () {
            v.style.display = 'none';
            var fb = v.nextElementSibling;
            if (fb) fb.style.display = 'block';
          });
        }
      })(videos[i]);
    }
  }

  function build() {
    // Remove any legacy Atlas chatbot markup so we never render two bots.
    ['atlasToggle', 'atlasChat', 'atlas-toggle', 'atlas-chat'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.parentNode.removeChild(el);
    });
    if (document.getElementById('atlas-widget')) return;

    var style = document.createElement('style');
    style.id = 'atlas-widget-styles';
    style.textContent = CSS;
    document.head.appendChild(style);

    var root = document.createElement('div');
    root.id = 'atlas-widget';
    root.innerHTML =
      '<div class="aw-greet" id="aw-greet">Hi! I\'m <b>Atlas</b> 🐻 Need help getting started?</div>' +
      '<button class="aw-toggle" id="aw-toggle" aria-label="Chat with Atlas">' +
        mascotMedia('') +
        '<svg class="aw-x" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
      '</button>' +
      '<div class="aw-chat" id="aw-chat" role="dialog" aria-label="Atlas chat">' +
        '<div class="aw-head">' +
          '<div class="aw-av">' + mascotMedia('') + '</div>' +
          '<div class="aw-hi"><h3>ATLAS</h3><p>Cal Strong Helper</p></div>' +
          '<div class="aw-badge">Online</div>' +
        '</div>' +
        '<div class="aw-msgs" id="aw-msgs"></div>' +
        '<div class="aw-qa" id="aw-qa">' +
          '<button class="aw-qb" data-msg="What programs do you offer?">Programs</button>' +
          '<button class="aw-qb" data-msg="What are your hours?">Schedule</button>' +
          '<button class="aw-qb" data-msg="How do I sign up?">Sign Up</button>' +
          '<button class="aw-qb" data-msg="Tell me about birthday parties">Parties</button>' +
        '</div>' +
        '<div class="aw-in">' +
          '<input id="aw-input" type="text" placeholder="Ask me anything..." aria-label="Chat message"/>' +
          '<button class="aw-send" id="aw-send" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg></button>' +
        '</div>' +
        '<div class="aw-foot">Powered by <span>Cal Strong</span></div>' +
      '</div>';
    document.body.appendChild(root);
    forcePlayVideos(root);

    wire(root);
  }

  function wire(root) {
    var toggle = root.querySelector('#aw-toggle');
    var chat = root.querySelector('#aw-chat');
    var msgs = root.querySelector('#aw-msgs');
    var input = root.querySelector('#aw-input');
    var send = root.querySelector('#aw-send');
    var qa = root.querySelector('#aw-qa');
    var greet = root.querySelector('#aw-greet');
    var open = false, greeted = false;

    function openChat() {
      open = true;
      toggle.classList.add('aw-open');
      chat.classList.add('aw-visible');
      hideGreet();
      if (!greeted) {
        greeted = true;
        setTimeout(function () {
          bot("Hey — I'm <strong>Atlas</strong>, the Cal Strong bear! 🐻 I can help with our gymnastics programs, schedules, parties, pricing, or getting registered. What can I do for you?");
        }, 350);
      }
      setTimeout(function () { input.focus(); }, 350);
    }
    function closeChat() { open = false; toggle.classList.remove('aw-open'); chat.classList.remove('aw-visible'); }
    function hideGreet() { if (greet) greet.classList.remove('aw-show'); }

    toggle.addEventListener('click', function () { open ? closeChat() : openChat(); });
    send.addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    qa.addEventListener('click', function (e) {
      var b = e.target.closest('.aw-qb');
      if (!b) return;
      go(b.dataset.msg);
      qa.style.display = 'none';
    });
    if (greet) greet.addEventListener('click', openChat);

    function submit() {
      var t = input.value.trim();
      if (!t) return;
      input.value = '';
      go(t);
    }
    function go(t) {
      user(t);
      qa.style.display = 'none';
      typing(true);
      setTimeout(function () { typing(false); bot(respond(t)); }, 600 + Math.random() * 600);
    }
    function user(t) { add('aw-user', esc(t)); }
    function bot(h) { add('aw-bot', h); }
    function add(kind, html) {
      var d = document.createElement('div');
      d.className = 'aw-msg ' + kind;
      d.innerHTML = kind === 'aw-bot'
        ? '<div class="aw-mav"><img src="' + LOGO + '" alt="Atlas"/></div><div class="aw-bub">' + html + '</div>'
        : '<div class="aw-bub">' + html + '</div>';
      msgs.appendChild(d);
      msgs.scrollTop = msgs.scrollHeight;
    }
    function typing(on) {
      if (on) {
        var d = document.createElement('div');
        d.className = 'aw-msg aw-bot';
        d.id = 'aw-typing';
        d.innerHTML = '<div class="aw-mav"><img src="' + LOGO + '" alt="Atlas"/></div><div class="aw-bub"><div class="aw-ti"><span></span><span></span><span></span></div></div>';
        msgs.appendChild(d);
        msgs.scrollTop = msgs.scrollHeight;
      } else {
        var t = document.getElementById('aw-typing');
        if (t) t.remove();
      }
    }
    function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

    // Wave the visitor over a few seconds after load (once), unless they engage.
    setTimeout(function () {
      if (!open && greet) {
        greet.classList.add('aw-show');
        setTimeout(hideGreet, 7000);
      }
    }, 4500);
  }

  // --- Knowledge base (updated Sep 2026 — owner-approved source of truth) -----
  function respond(i) {
    var q = i.toLowerCase();

    // Greetings
    if (/^(hi|hello|hey|yo)\b/i.test(q)) {
      return "Atlas here! 🐻 Ask me about programs, schedules, pricing, parties, the Cal Strong Classic, or how to get registered!";
    }
    if (/thank/i.test(q)) {
      return "You're welcome! If you need anything else, just ask. Enroll at <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>our portal</a> or email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a>!";
    }

    // Hours / schedule
    if (/schedule|hour|when|open|time/i.test(q)) {
      return "<strong>Class hours:</strong><br>Mon–Fri: 3:30–9:00 PM<br>Saturday: 8:00 AM–1:30 PM<br><br><strong>Management office:</strong> Mon–Fri 1:00–3:00 PM<br><br>Full class schedule and openings: <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>parent portal</a>. Special events — Open Gym (1st Friday), Parents Night Out (3rd Friday), Tumbling Clinic (last Friday) — register online before arriving.";
    }

    // Trial / assessment (must come before the general programs check)
    if (/trial|assessment|free class|try.*class|test.*class/i.test(q)) {
      return "We offer a <strong>free 20-minute assessment</strong> — not a trial class. Here's the difference:<br><br>Our coaches use the assessment to watch your child move, ask a few questions, and confirm the right class and level before you enroll. It sets your child up for success from day one instead of guessing.<br><br>To schedule your free assessment, email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> or call <a href='tel:925-826-5690'>(925) 826-5690</a>.";
    }

    // Programs overview
    if (/program|class|offer|what.*do.*you/i.test(q)) {
      return "Here's our full lineup:<br><br><strong>Parent &amp; Tot</strong> — Ages 1.5–3.4. Participating parent/guardian required.<br><strong>Kindergym</strong> — Ages 3.5–6. Three levels, play-based learning.<br><strong>Girls Rec</strong> — Ages 5.5–14. Levels 1–3, 70–90 min classes.<br><strong>Boys Rec</strong> — Ages 5.5–14. Levels 1–3, 70–90 min classes.<br><strong>Tumbling</strong> — Ages 5.5–16. Cubs → Bears → Intermediate/Advanced, 60 min.<br><strong>High School Cheer Tumbling</strong> — Wednesdays 7:30–9:00 PM.<br><strong>Adult Tumbling</strong> — Tuesdays 7:30–8:30 PM. $25 drop-in or $160/8-class pass.<br><strong>Competitive &amp; Pre-Team</strong> — By invitation/placement.<br><br>We also host birthday parties, Open Gym, Parents Night Out, and the Cal Strong Classic meet!";
    }

    // Age-specific
    if (/age|old|year|how.*old/i.test(q)) {
      if (/1\b|1\.5|toddler|tot/i.test(q)) {
        return "We welcome athletes starting at <strong>1.5 years</strong> in our <strong>Parent &amp; Tot</strong> program — a participating parent or guardian attends with the child. Contact the office for pricing and availability.";
      }
      if (/2|3\b|preschool|young/i.test(q)) {
        return "Ages 1.5–3.4 can join our <strong>Parent &amp; Tot</strong> program (participating parent required). Ages 3.5–4.5 move into <strong>Kindergym 1</strong> at $125/month. Contact the office for current openings!";
      }
      if (/4|five|5\b|kinder/i.test(q)) {
        return "Ages 3.5–6 are in <strong>Kindergym</strong> (three levels). Kindergym 1 is ages 3.5–4.5; Kindergym 2 is 4.5–5.4; Kindergym 3 bridges to Rec at ages 5–6. All Kindergym levels are <strong>$125/month</strong>. Placement may also reflect readiness. Enroll at the <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>parent portal</a>!";
      }
      if (/6|seven|7|eight|8|rec/i.test(q)) {
        return "Ages 5.5 and up join <strong>Girls or Boys Rec</strong>. Level 1 (girls 5.5–7.5, boys 5.5–14) is $145/month for 70-min classes. Level 2 is also $145/month. Level 3 is $170/month for 90-min classes. Enroll at <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>the portal</a>!";
      }
      if (/teen|high school|15|16|adult/i.test(q)) {
        return "We offer <strong>High School Cheer Tumbling</strong> ($170/month, Wednesdays 7:30–9:00 PM) and <strong>Adult Tumbling</strong> ($25 drop-in or $160 for an 8-class pass, Tuesdays 7:30–8:30 PM). Email <a href='mailto:info@californiastrongathletics.com'>info@</a> to get started!";
      }
    }

    // Pricing
    if (/how much|cost|price|tuition|fee/i.test(q)) {
      if (/adult/i.test(q)) {
        return "<strong>Adult Tumbling:</strong><br>$25 drop-in class (Tuesdays 7:30–8:30 PM)<br>$160 for an 8-class punch pass — use as you go, no expiration.<br><br>Email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> to get started!";
      }
      if (/team|competitive/i.test(q)) {
        return "<strong>Competitive Team tuition:</strong> $350–$625/month depending on level and training hours (7.5–20 hrs/week).<br><br>Pre-team programs: Rising Rockets $225/month · Jedi Boys $225/month · Advanced Girls Pre-Team $280/month.<br><br>Team placement is by annual invitation. Tell the front desk if you're interested and we'll confirm eligibility.";
      }
      if (/kinder|young|toddler|parent.*tot/i.test(q)) {
        return "<strong>Kindergym pricing:</strong><br>Kickoff (1 class/week): $125/month<br>Platinum (2 classes/week + 2 bonus + priority enrollment): $165/month<br>Ultimate (3 classes/week + 2 bonus): $199/month<br><br>Plus a one-time $75 annual registration and insurance fee. Enroll at <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>our portal</a>!";
      }
      if (/cheer|high school/i.test(q)) {
        return "High School Cheer Tumbling is <strong>$170/month</strong> (Wednesdays 7:30–9:00 PM). Email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> for details.";
      }
      return "Here's a quick pricing overview:<br><br><strong>Kindergym (3.5–6):</strong> $125/month Kickoff · $165 Platinum · $199 Ultimate<br><strong>Rec / Tumbling Levels 1–2 (5.5+):</strong> $145/month Kickoff · $185 Platinum · $199 Ultimate<br><strong>Rec / Tumbling Level 3:</strong> $170/month Kickoff · $210 Platinum · $225 Ultimate<br><strong>Adult Tumbling:</strong> $25 drop-in or $160/8-class pass<br><strong>Annual fee:</strong> $75/student (registration + insurance)<br><strong>Sibling discount:</strong> 20%<br><br>Full pricing at <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>our portal</a>!";
    }

    // Membership tiers
    if (/membership|kickoff|platinum|ultimate|tier/i.test(q)) {
      return "<strong>Membership tiers:</strong><br><br><strong>Kickoff</strong> — Base tuition, 1 class/week, 1 bonus class/month<br><strong>Platinum</strong> — +$40/month: 2 classes/week, 2 bonus classes/month, priority enrollment, quarterly evaluations<br><strong>Ultimate</strong> — $199–$225/month: 3 classes/week, 2 bonus classes/month<br><br>Bonus classes may be booked up to 7 days in advance, don't roll over, and must be requested by emailing <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a>.";
    }

    // 30-day conditional (enrollment protection — distinct from the free assessment)
    if (/30.day|conditional|refund.*policy|tuition.*back/i.test(q)) {
      return "Once enrolled, Cal Strong offers a <strong>30-Day Conditional Trial</strong> for Rec, Tumbling, and Kindergym (not team programs).<br><br>Enrollment starts an active month-to-month membership that <strong>continues automatically</strong> until you submit written cancellation. During the first 30 days, the athlete must attend every scheduled class (up to 4 classes). If it's not the right fit after those classes, you can request a tuition refund. Missing a class or continuing beyond 4 classes ends refund eligibility.<br><br>To cancel or request a refund, email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> before the first of the month.";
    }

    // Refund / cancel
    if (/refund|money.*back/i.test(q)) {
      return "Tuition refunds are available through our <strong>30-Day Conditional Trial</strong> — attend every scheduled class in the first 30 days (up to 4 classes), and if it's not the right fit, request a refund. The $75 annual fee is non-refundable.<br><br>Important: enrollment starts an <strong>active month-to-month membership</strong> that continues until you submit written cancellation before the first of the month. To cancel, use the portal or email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a>.";
    }
    if (/cancel|quit|drop|stop/i.test(q)) {
      return "To cancel, submit written notice through the <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>parent portal</a> or email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> <strong>before the first day of the month</strong>.<br><br>Notices received on or after the 1st extend the drop period. Competitive team deposits follow a separate policy — ask us for details.";
    }

    // Enrollment / sign up
    if (/sign.*up|enroll|register|join|start|how.*do.*i/i.test(q)) {
      return "Enrollment is all online!<br><br>1. Download the <strong>iClassPro</strong> app or go to <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>our portal</a><br>2. Enter organization keyword: <strong>CSAGYMNASTICS</strong><br>3. Create your family account and add your child<br>4. Select a class and complete payment<br><br>First month tuition + $75 annual fee are due at enrollment. Questions? Email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a>!";
    }

    // Dress code
    if (/wear|clothes|dress|sock|barefoot|outfit/i.test(q)) {
      return "<strong>Dress code:</strong><br>• Fitted athletic clothing — full range of motion required<br>• Secure long hair (ponytail or bun)<br>• No jewelry, jeans, restrictive, or baggy clothing<br>• Trampoline socks are allowed; otherwise athletes participate <strong>barefoot</strong><br><br>No bare feet entering the gym before class — trampoline socks can be purchased at the front desk if needed.";
    }

    // Parent watching
    if (/watch|observe|parent|lobby|view/i.test(q)) {
      return "Parents watch from our comfortable <strong>viewing lobby</strong> through the windows and a live camera stream.<br><br>For safety, parents may <strong>not enter the gym</strong> unless enrolled with their child in Parent &amp; Tot. This helps athletes stay focused and build independence.";
    }

    // Safety / coaches
    if (/safe|safety|hurt|injur|certif|coach/i.test(q)) {
      return "Safety is our top priority. Our coaches are trained in safety, skill progressions, and appropriate spotting, and Cal Strong aligns training practices with USA Gymnastics guidelines.<br><br>For specific safety or medical questions, please contact management at <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a>.";
    }

    // Unlimited classes
    if (/unlimited/i.test(q)) {
      return "<strong>Unlimited Classes</strong> are available to enrolled members in <strong>June, July, November, and December</strong>.<br><br>During these months, eligible members can check into additional classes beyond their regular schedule. Booking is <strong>same-day only</strong> and based on eligibility and age.<br><br>To book: identify the specific class and time you'd like to attend, then email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> with your request. Availability is not guaranteed — first come, first served.";
    }

    // Makeup / bonus classes
    if (/make.*up|makeup|miss|absent|bonus/i.test(q)) {
      return "We don't offer traditional makeup classes. Instead, every membership includes bonus classes:<br><br><strong>Kickoff:</strong> 1 bonus class/month<br><strong>Platinum &amp; Ultimate:</strong> 2 bonus classes/month<br><br>Bonus classes may be booked up to <strong>7 days in advance</strong>, are subject to availability, and do <strong>not</strong> roll over. To request one, email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> with the class and time you'd like.<br><br><strong>Unlimited months:</strong> In June, July, November, and December, enrolled members can attend additional classes — booked same-day only. Email info@ with the class and time you want.";
    }

    // Siblings / additional class
    if (/sibling|brother|sister|two.*kid|both.*kid|additional.*class|second.*class/i.test(q)) {
      return "Great news on both fronts!<br><br><strong>Sibling discount:</strong> 20% off enrollment for additional children.<br><strong>Additional class:</strong> Up to 73% off when an athlete adds a second rec or tumbling class.<br><br>Use our <a href='/#class-finder' style='color:var(--aw-bright)'>Family Class Finder</a> to see all overlapping same-day options. Email <a href='mailto:info@californiastrongathletics.com'>info@</a> to coordinate schedules!";
    }

    // Birthday parties
    if (/party|parties|birthday/i.test(q)) {
      return "We host awesome birthday parties!<br><br><strong>Ninja Plus:</strong> $399 — up to 10 children<br><strong>Ninja Gold:</strong> $499 — up to 15 children<br><strong>Ninja Extreme:</strong> $599 — up to 20 children<br>Additional children: $15 each<br><br>Add-ons available: extended gym time, extra coaches, bounce house.<br><br>Book through the <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>parent portal</a> — check current availability and add-on pricing there!";
    }

    // Events
    if (/event|open gym|parents night|tumbling clinic|monthly/i.test(q)) {
      return "<strong>Monthly events:</strong><br><br><strong>Open Gym</strong> — 1st Friday of the month, 7:00–8:30 PM<br>Members: $15 early bird / $20 regular · Non-members: $20 · Register online.<br><br><strong>Parents Night Out</strong> — 3rd Friday, 7:00–10:30 PM<br>$55 early bird · $65 regular/non-member · Themed events, pricing may vary.<br><br><strong>Tumbling Clinic</strong> — Last Friday, 2 hours<br>$40 early bird · $45 regular · $50 non-member<br><br>Register through the <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>portal</a> — don't rely on walk-in availability.";
    }

    // Cal Strong Classic
    if (/classic|meet|competition|usag.*boys|boys.*meet/i.test(q)) {
      return "<strong>Cal Strong Classic — Feb 27–28, 2027</strong><br><br>USAG Boys Levels 3–10<br>Athlete entry: $130/athlete<br>Team awards: $100 to the largest team per session · $50 to first place per session<br>Spectators: $20 admission · Children 5 &amp; under free<br>Hospitality: Texas-style BBQ with vegetarian and vegan options<br><br>For registration, deadlines, and details: <a href='/pages/cal-strong-classic' style='color:var(--aw-bright)'>Cal Strong Classic page</a>.";
    }

    // Competitive team
    if (/team|competitive|tryout|pre.*team|preteam/i.test(q)) {
      return "<strong>Competitive &amp; Pre-Team Programs:</strong><br><br>Team placement is by annual invitation. If you're interested, tell the front desk — staff will confirm eligibility.<br><br><strong>Pre-team:</strong> Rising Rockets $225/mo (3 hrs/wk) · Jedi Boys $225/mo (3 hrs/wk) · Advanced Girls Pre-Team $280/mo (4 hrs/wk)<br><strong>Competitive team:</strong> $350–$625/month, 7.5–20 training hours/week by level<br><br>Atlas cannot promise an invitation, level, or roster spot. Contact <a href='mailto:info@californiastrongathletics.com'>info@</a> for details.";
    }

    // Location
    if (/location|where|address|direction/i.test(q)) {
      return "<strong>2231 Commerce Avenue</strong><br>Concord, CA 94520<br><br>Call <a href='tel:925-826-5690'>(925) 826-5690</a> if you need directions!";
    }

    // App / portal
    if (/app|download|portal|iclasspro/i.test(q)) {
      return "Download the <strong>iClassPro</strong> app and enter organization keyword: <strong>CSAGYMNASTICS</strong><br><br>Use the portal to manage enrollment, book bonus classes, submit drop requests, and register for special events. For management support, email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a>.";
    }

    return "For the best answer on that, reach out to our team at <strong><a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a></strong>. Or ask me about programs, schedules, pricing, parties, the Cal Strong Classic, or how to get started!";
  }

  // --- Boot -------------------------------------------------------------------
  function boot() {
    loadLeadWidget(build);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
