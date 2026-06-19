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
  var VIDEO = BASE + 'images/atlas/atlas-video.webm';
  var LOGO = BASE + 'images/logo.png';

  // --- Styles -----------------------------------------------------------------
  var CSS = [
    '#atlas-widget{--aw-green:#2d8c3c;--aw-bright:#3aab4a;--aw-dark:#1e6b2a;--aw-bg:#0a0a0a;--aw-panel:#111;--aw-panel2:#181818;--aw-text:#f0f0f0;font-family:"Barlow",system-ui,-apple-system,Segoe UI,Roboto,sans-serif}',
    '#atlas-widget *{box-sizing:border-box}',

    /* Toggle button */
    '.aw-toggle{position:fixed;bottom:28px;right:28px;z-index:100000;width:70px;height:70px;border-radius:50%;border:3px solid var(--aw-green);background:var(--aw-bg);cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 30px rgba(45,140,60,.35);overflow:hidden;padding:0;animation:aw-pulse 2.6s ease-in-out infinite,aw-bob 3.4s ease-in-out infinite;transition:transform .3s}',
    '.aw-toggle:hover{transform:scale(1.08)}',
    '.aw-toggle.aw-open{animation:none}',
    '.aw-toggle video,.aw-toggle img.aw-fallback{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 20%;transition:opacity .3s,transform .3s}',
    '.aw-toggle.aw-open video,.aw-toggle.aw-open img.aw-fallback{opacity:0;transform:scale(.5)}',
    '.aw-toggle .aw-x{position:absolute;opacity:0;transform:rotate(-90deg) scale(.5);transition:all .3s;color:#fff}',
    '.aw-toggle.aw-open .aw-x{opacity:1;transform:rotate(0) scale(1)}',
    '.aw-toggle::after{content:"";position:absolute;top:5px;right:5px;width:14px;height:14px;background:var(--aw-bright);border-radius:50%;border:2px solid var(--aw-bg);z-index:3;transition:opacity .3s}',
    '.aw-toggle.aw-open::after{opacity:0}',
    '@keyframes aw-pulse{0%,100%{box-shadow:0 6px 30px rgba(45,140,60,.35),0 0 0 0 rgba(45,140,60,.30)}50%{box-shadow:0 6px 30px rgba(45,140,60,.35),0 0 0 12px rgba(45,140,60,0)}}',
    '@keyframes aw-bob{0%,100%{translate:0 0}50%{translate:0 -6px}}',

    /* Greeting tooltip */
    '.aw-greet{position:fixed;bottom:46px;right:108px;z-index:99999;background:var(--aw-panel);color:var(--aw-text);border:1px solid rgba(45,140,60,.4);padding:10px 14px;border-radius:14px 14px 4px 14px;font-size:.82rem;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:200px;opacity:0;transform:translateX(12px) scale(.9);pointer-events:none;transition:all .35s cubic-bezier(.34,1.56,.64,1)}',
    '.aw-greet.aw-show{opacity:1;transform:translateX(0) scale(1);pointer-events:auto}',
    '.aw-greet b{color:var(--aw-bright)}',

    /* Chat panel */
    '.aw-chat{position:fixed;bottom:112px;right:28px;z-index:99999;width:390px;max-width:calc(100vw - 40px);height:560px;max-height:calc(100vh - 150px);background:var(--aw-panel);border-radius:20px;border:1px solid rgba(45,140,60,.25);box-shadow:0 24px 70px rgba(0,0,0,.55);display:flex;flex-direction:column;overflow:hidden;transform:translateY(24px) scale(.95);opacity:0;pointer-events:none;transition:transform .38s cubic-bezier(.34,1.56,.64,1),opacity .25s}',
    '.aw-chat.aw-visible{transform:translateY(0) scale(1);opacity:1;pointer-events:all}',

    /* Header */
    '.aw-head{background:linear-gradient(135deg,var(--aw-panel2),#162616);padding:15px 18px;display:flex;align-items:center;gap:12px;border-bottom:1px solid rgba(45,140,60,.18);flex-shrink:0}',
    '.aw-av{width:46px;height:46px;border-radius:12px;background:var(--aw-bg);border:2px solid var(--aw-green);flex-shrink:0;position:relative;overflow:hidden}',
    '.aw-av video,.aw-av img{width:100%;height:100%;object-fit:cover;object-position:center 20%}',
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
    '@media(prefers-reduced-motion:reduce){.aw-toggle{animation:none}.aw-chat,.aw-msg,.aw-greet{transition:opacity .2s}}'
  ].join('');

  // --- Mascot media: looping video with a logo fallback if it fails to load. --
  function mascotMedia(extraClass) {
    return (
      '<video class="' + extraClass + '" autoplay muted loop playsinline ' +
      'onerror="this.style.display=\'none\';var f=this.nextElementSibling;if(f)f.style.display=\'block\'">' +
      '<source src="' + VIDEO + '" type="video/webm"></video>' +
      '<img class="aw-fallback" src="' + LOGO + '" alt="Atlas" style="display:none">'
    );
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

  // --- Knowledge base ---------------------------------------------------------
  function respond(i) {
    var q = i.toLowerCase();

    if (/how much|cost|price|tuition|fee/i.test(q)) {
      if (/6|six|7|seven|8|eight|rec|older/i.test(q)) {
        return "Great question! For kids 5.5 and older, we have Recreational Gymnastics with three tiers:<br><br><strong>Kickoff:</strong> $145/month (1 class/week)<br><strong>Platinum:</strong> $185/month (2 classes/week + quarterly evaluations + skill tree)<br><strong>Ultimate:</strong> $199/month (3 classes/week + extra perks)<br><br>Classes are 70 minutes for Levels 1/2 or 90 minutes for Levels 3/4 - longest in the Bay Area! Plus a one-time $75 annual insurance fee. Enroll at <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>our portal</a>!";
      }
      if (/kinder|young|toddler|1|2|3|4|5|preschool/i.test(q)) {
        return "Perfect! For ages 1-5.5, we have KinderGym:<br><br><strong>Kickoff:</strong> $125/month (1 class/week)<br><strong>Platinum:</strong> $165/month (2 classes/week + quarterly evaluations)<br><strong>Ultimate:</strong> $199/month (3 classes/week)<br><br>Classes are 45 minutes of play-based learning. Plus a one-time $75 annual insurance fee. They age out at 5.5 and move to Rec! Enroll at <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>our portal</a>!";
      }
      if (/team|competitive/i.test(q)) {
        return "Competitive Team costs vary by level:<br><br><strong>Monthly:</strong> $280-287/month (6-19 hours/week depending on level)<br><strong>Annual costs:</strong> ~$5,000-6,000+ including uniform ($350), meet fees ($720-750), coach fees ($400), plus travel<br><br>Tryouts are once per year. We recommend starting in rec classes first to build foundation! Contact <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> for details.";
      }
      if (/adult/i.test(q)) {
        return "Adult Gymnastics (ages 16+) uses a punch pass system:<br><br><strong>Single class:</strong> $25<br><strong>8-class bundle:</strong> $160 (saves $40!)<br><br>Classes never expire. Tuesdays & Wednesdays at 7:30 PM - Handstand Basics & Open Gym. No experience needed! Buy passes at <a href='https://www.californiastrongathletics.com/portal/proshop' target='_blank'>our Pro Shop</a>.";
      }
      return "We have programs for all ages!<br><br><strong>KinderGym (1-5.5):</strong> $125-199/month<br><strong>Rec/Tumbling (5.5+):</strong> $145-199/month<br><strong>Adult (16+):</strong> $25/class or $160/8 classes<br><br>Plus one-time $75 annual insurance fee. View full pricing at <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>our portal</a>!";
    }

    if (/trial|try|free class|test|first.*class/i.test(q)) {
      return "We don't offer trial classes, and here's why: building skills takes time! You can't judge if your child loves gymnastics from one 45-minute class.<br><br>Instead, we offer a <strong>30-day conditional trial with tuition refund</strong>. Enroll, attend all available classes for 30 days (4-5 classes), and if it's not the right fit, cancel and get your tuition back. You're only out the $75 insurance fee.<br><br>This gives your child a real chance to discover if they love gymnastics!";
    }
    if (/refund|money.*back|cancel|don.*like|hate/i.test(q)) {
      return "Our 30-day conditional trial means: attend all available classes for 30 days, and if it's not the right fit, you can cancel and get your <strong>tuition refunded</strong>. The $75 annual insurance fee is non-refundable.<br><br>Building skills and comfort takes time - one class isn't enough to know! Give it the full 30 days with consistent attendance. To cancel, go to the portal or email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> <strong>before the end of the month</strong>.";
    }
    if (/sign.*up|enroll|register|join|start|how.*do.*i/i.test(q)) {
      return "Enrollment is easy - all online!<br><br>1. Go to <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>our portal</a><br>2. Create family account<br>3. Add your child's info<br>4. Select a class<br>5. Enter payment (card on file required)<br><br>You'll be charged first month tuition + $75 insurance fee. All waivers done online. Questions? Email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a>!";
    }
    if (/schedule|time|hour|when|open/i.test(q)) {
      return "<strong>Hours:</strong><br>Mon-Fri: 2:00 PM - 8:00 PM<br>Saturday: 8:00 AM - 5:00 PM<br>Sunday: 8:00 AM - 1:00 PM (Team only)<br><br><strong>Class times:</strong> View full schedule at <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>our portal</a>!<br><br>Adult classes: Tue & Wed 7:30 PM. Open Gym: First & Last Friday 7:00-8:30 PM. Parents Night Out: Third Friday 7:00-10:30 PM.";
    }
    if (/program|class|offer|what.*do.*you/i.test(q)) {
      return "Here's our full lineup:<br><br><strong>KinderGym</strong> — Ages 1-5.5. Play-based learning, 45-min classes.<br><strong>Girls Gymnastics</strong> — Ages 5.5-14. Cartwheels, beams, confidence. 70-90 min classes.<br><strong>Boys Gymnastics</strong> — Ages 5.5-14. Train hard, dream big. 70-90 min classes.<br><strong>Coed Tumbling</strong> — Ages 5.5-16. Flips, twists, tumbles. 60-min classes.<br><strong>Competitive Team</strong> — Ages 5-18. USAGYM-trained coaching.<br><strong>Adult Gymnastics</strong> — 16+. Tue & Wed 7:30 PM.<br><br>We also host birthday parties, camps, and special events!";
    }
    if (/age|old|year/i.test(q)) {
      if (/4|four|young/i.test(q)) {
        return "At 4 years old, your child should be in <strong>KinderGym</strong> (ages 1-5.5). It's 45 minutes of play-based learning perfect for littles! Pricing: $125-199/month depending on tier. They'll age out at 5.5 and move to Rec Level 1!";
      }
      if (/6|six|7|seven/i.test(q)) {
        return "At 6-7 years old, your child should be in <strong>Rec Level 1</strong> (ages 5.5+). Classes are 70 minutes (way longer than typical gyms!). Pricing: $145-199/month depending on tier. Perfect for building gymnastics fundamentals!";
      }
      if (/15|16|teen|adult/i.test(q)) {
        return "At 15-16+, join our <strong>Adult Gymnastics</strong> class! Tuesdays & Wednesdays 7:30 PM. No experience needed - handstand basics, tumbling, open gym. $25/class or $160 for 8-class bundle. All skill levels welcome!";
      }
    }
    if (/sibling|brother|sister|two.*kid|both.*kid/i.test(q)) {
      return "Great news! You get a <strong>20% sibling discount</strong> on the second child (and additional siblings). Plus, since Rec and Tumbling are priced the same, you can MIX programs - like 1 Rec + 1 Tumbling class per week under one Platinum membership!<br><br>We can also help coordinate overlapping class times. Email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> and say 'I need overlapping class times for siblings' - we'll help!";
    }
    if (/party|parties|birthday/i.test(q)) {
      return "We host unforgettable birthday bashes!<br><br><strong>Ninja Plus:</strong> $399 (10 kids) - 1 host<br><strong>Ninja Gold ⭐:</strong> $499 (15 kids) - 2 hosts<br><strong>Ninja Extreme:</strong> $599 (20 kids) - 2 hosts<br><br>Additional kids $20 each. Add-ons: extended gym time (+$75), extra coaches (+$75), bounce house (+$100).<br><br>Includes 1hr gym time + 30min party room. Book at <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>the portal</a> or call (925) 826-5690!";
    }
    if (/location|where|address|direction/i.test(q)) {
      return "<strong>2231 Commerce Avenue</strong><br>Concord, California 94520<br><br>Plenty of parking in our lot! Call <a href='tel:925-826-5690'>(925) 826-5690</a> if you need directions.";
    }
    if (/cancel|quit|drop|stop/i.test(q)) {
      return "To cancel, submit a drop notice in the <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>portal</a> or email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> <strong>before the end of the month</strong> (by 11:59pm last day).<br><br>We process billing on the 1st. Cancel by month-end = no next month charge. Cancel on the 1st or later = charged for that month (no refunds, but classes available).";
    }
    if (/make.*up|makeup|miss|absent|bonus/i.test(q)) {
      return "We don't offer traditional makeup classes, but here's what you get:<br><br><strong>Bonus classes each month:</strong><br>- Kickoff: 1 bonus class<br>- Platinum/Ultimate: 2 bonus classes<br><br>These DON'T roll over - use them or lose them! To use: find an available class in the <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>portal</a>, then email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a> to request registration.";
    }
    if (/wear|bring|need|clothes/i.test(q)) {
      return "<strong>Dress code:</strong><br>- Tight-fitting clothing (not loose)<br>- Girls: shirt that won't go over head when upside down<br>- Boys: shorts & t-shirt OK<br>- Hair in ponytail<br>- NO jewelry or necklaces<br><br><strong>Bring:</strong> Water bottle. Don't enter gym barefoot - wear socks or buy trampoline socks here!<br><br><strong>First day:</strong> You'll get a welcome package with coupons, water bottle, and stickers!";
    }
    if (/safe|safety|hurt|injur/i.test(q)) {
      return "Safety is our top priority! If a child gets injured:<br><br>1. Coaches assess & provide first aid (full medical equipment on-site)<br>2. Injury documented<br>3. Parents called immediately<br>4. Child sits out until parent picks up<br><br>Our staff is USAGYM-trained. We carry liability insurance (covered by your $75 annual fee).";
    }
    if (/watch|observe|parent|lobby/i.test(q)) {
      return "Parents watch from the <strong>lobby</strong>! We have 3 large windows PLUS a big TV showing live camera feeds from across the gym.<br><br>Parents are NOT allowed in the gym (except parent-tot KinderGym). This helps kids focus and build independence.<br><br><strong>First day exception:</strong> If your child has severe anxiety and won't enter alone, we may allow you in briefly. After that, lobby only!";
    }
    if (/team|competitive|tryout/i.test(q)) {
      return "<strong>Competitive Team Details:</strong><br><br><strong>Tryouts:</strong> Once per year (plus rolling invites).<br><br><strong>Time commitment:</strong><br>- Level 2: 6 hrs/week<br>- Level 3: 9 hrs/week<br>- Level 4: 12 hrs/week<br>- Level 5+: 19 hrs/week<br><br><strong>Cost:</strong> ~$5,000-6,000+/year<br><br><strong>Recommendation:</strong> Start in rec classes first to build a foundation!";
    }
    if (/app|download/i.test(q)) {
      return "Download our mobile app to enroll, check attendance, book parties, and more — all on the go!<br><br>Use keyword: <strong>CSAGYMNASTICS</strong>";
    }
    if (/^(hi|hello|hey|yo)\b/i.test(q)) {
      return "Atlas here! 🐻 Ask me about programs, schedules, parties, registration, or anything Cal Strong!";
    }
    if (/thank/i.test(q)) {
      return "You're welcome! If you need anything else, just ask. Enroll at <a href='https://portal.iclasspro.com/csagymnastics' target='_blank'>our portal</a> or email <a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a>!";
    }
    return "For the best answer on that, reach out to our team at <strong><a href='mailto:info@californiastrongathletics.com'>info@californiastrongathletics.com</a></strong> or call <strong><a href='tel:925-826-5690'>(925) 826-5690</a></strong>. Or ask me about programs, schedules, pricing, parties, or how to get started!";
  }

  // --- Boot -------------------------------------------------------------------
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
