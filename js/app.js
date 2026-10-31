/* LockIn Grove demo app. Replace the localStorage adapter below with API calls for a real backend. */
(() => {
  "use strict";

  const STORE_KEY = "lockin-grove-v1";
  const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const todayKey = () => dateKey(new Date());
  const base = location.pathname.includes("/pages/") ? "../" : "";
  const link = (name) => name === "home" ? `${base}index.html` : `${base}pages/${name}.html`;
  const buddyMap = { Bunny: "🐰", Fox: "🦊", Owl: "🦉", Frog: "🐸", Panda: "🐼" };
  const questSeed = [
    { id: "phone", title: "Give your phone a tiny time-out", detail: "Leave it in another room for 25 minutes", time: "25 min", xp: 25, level: "Sapling", icon: "📵" },
    { id: "water", title: "Water break!", detail: "Drink a glass of water and reset", time: "2 min", xp: 10, level: "Seedling", icon: "💧" },
    { id: "stretch", title: "Uncurl like a fern", detail: "Try a gentle 2-minute stretch", time: "2 min", xp: 10, level: "Seedling", icon: "🌿" },
    { id: "plan", title: "Plant three study seeds", detail: "Write down 3 things you want to study", time: "3 min", xp: 15, level: "Seedling", icon: "📝" },
    { id: "sprint", title: "One thing at a time", detail: "Try a 10-minute single-task sprint", time: "10 min", xp: 20, level: "Sapling", icon: "⏱️" },
    { id: "outside", title: "Say hello to the sky", detail: "Take a 5-minute nature break outside", time: "5 min", xp: 15, level: "Seedling", icon: "🌤️" },
    { id: "eco", title: "A little less plastic", detail: "Refill your bottle instead of buying one", time: "1 min", xp: 10, level: "Seedling", icon: "♻️", eco: true }
  ];
  const samplePlanner = [
    { id: "demo-1", title: "Review biology notes", subject: "Biology", priority: "High", date: todayKey(), done: false },
    { id: "demo-2", title: "Read one chapter of history", subject: "History", priority: "Medium", date: todayKey(), done: false },
    { id: "demo-3", title: "Pack a water bottle", subject: "Wellbeing", priority: "Low", date: todayKey(), done: false }
  ];
  const initialState = () => ({
    user: { name: "Riley", buddy: "Bunny", goal: 3, distractions: ["Phone"], studyTime: "Afternoons" },
    settings: { theme: "day", sound: false, reminders: false, reduceMotion: false },
    xp: 85, streak: 3, longestStreak: 5, lastActive: todayKey(), rainDay: true,
    completed: {}, activity: {}, sessions: [], trees: 2, planner: samplePlanner,
    timetable: {}, pledges: [], feedback: [], ecoCount: 0, giftClaimed: "",
    questOrder: questSeed.map((quest) => quest.id)
  });
  let state;
  try {
    state = JSON.parse(localStorage.getItem(STORE_KEY)) || initialState();
  } catch (error) {
    console.warn("LockIn Grove could not read saved data; starting a fresh grove.", error);
    state = initialState();
  }
  const save = () => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch (error) { toast("Your browser couldn't save this change. Check available storage.", false); console.error(error); }
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const page = document.body.dataset.page || "404";
  const todayDone = () => state.completed[todayKey()] || [];
  const buddy = () => buddyMap[state.user.buddy] || "🐰";
  const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  const titleCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function toast(message, leaf = true) {
    const region = $("#toast-region");
    if (!region) return;
    const node = document.createElement("div");
    node.className = `toast${leaf ? " leaf" : ""}`;
    node.textContent = message;
    region.append(node);
    setTimeout(() => node.remove(), 3400);
  }
  function burst(target) {
    const rect = target?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : innerHeight / 2;
    ["🍃", "✨", "🌱", "✦", "🍀"].forEach((icon, i) => {
      const particle = document.createElement("span");
      particle.className = "confetti";
      particle.textContent = icon;
      particle.style.left = `${x + (Math.random() * 90 - 45)}px`;
      particle.style.top = `${y + (Math.random() * 30 - 15)}px`;
      particle.style.animationDelay = `${i * 35}ms`;
      document.body.append(particle);
      setTimeout(() => particle.remove(), 1200);
    });
  }
  function markActivity() {
    const today = todayKey();
    state.activity[today] = true;
    if (state.lastActive !== today) {
      const prev = new Date(`${state.lastActive}T00:00:00`);
      const now = new Date(`${today}T00:00:00`);
      const gap = Math.round((now - prev) / 86400000);
      if (gap === 1) state.streak += 1;
      else if (gap > 1 && state.rainDay) { state.rainDay = false; state.streak += 1; toast("A Rain Day kept your streak cozy. Welcome back!"); }
      else if (gap > 1) state.streak = 1;
      state.longestStreak = Math.max(state.longestStreak, state.streak);
      state.lastActive = today;
      const milestone = [3, 7, 14, 30].find((n) => n === state.streak);
      if (milestone) setTimeout(() => toast(`${milestone} days growing together! Your grove is glowing.`), 250);
    }
    save();
  }
  function addXp(amount) {
    state.xp += amount;
    markActivity();
    save();
  }

  const navItems = [
    ["dashboard", "Today"], ["focus", "Focus"], ["planner", "Planner"],
    ["timetable", "Timetable"], ["progress", "Progress"], ["friends", "Friends"]
  ];
  function renderHeader() {
    const header = $("#site-header");
    if (!header) return;
    header.innerHTML = `<a class="skip-link" href="#app">Skip to content</a>
      <header class="site-header"><div class="container nav-wrap">
        <a class="brand" href="${link("home")}" aria-label="LockIn Grove home"><span class="brand-mark" aria-hidden="true">🌱</span><span>LockIn Grove</span></a>
        <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false">☰</button>
        <nav class="nav-links" aria-label="Main navigation">${navItems.map(([id, label]) => `<a href="${link(id)}"${page === id ? ' aria-current="page"' : ""}>${label}</a>`).join("")}<a href="${link("about")}"${page === "about" ? ' aria-current="page"' : ""}>About</a></nav>
        <div class="nav-cta"><a class="btn small soft desktop-cta" href="${link("settings")}">${buddy()} Profile</a><a class="btn small secondary desktop-cta" href="${link("signup")}">Join the Grove</a></div>
      </div></header>`;
    $(".menu-toggle", header).addEventListener("click", (event) => {
      const button = event.currentTarget;
      const nav = $(".nav-links", header);
      const open = nav.classList.toggle("open");
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      button.textContent = open ? "×" : "☰";
    });
  }
  function renderFooter() {
    const footer = $("#site-footer");
    if (!footer) return;
    footer.innerHTML = `<footer class="site-footer"><div class="container">
      <div class="footer-grid"><div><a class="brand" href="${link("home")}" style="color:#f7f5e8"><span class="brand-mark">🌱</span><span>LockIn Grove</span></a><p>A softer place to grow your focus. Little steps count, and your forest is always here when you return.</p></div>
      <div><strong>Find your rhythm</strong><a href="${link("dashboard")}">Today's quests</a><a href="${link("focus")}">Focus timer</a><a href="${link("planner")}">Planner</a><a href="${link("progress")}">Your progress</a></div>
      <div><strong>Explore</strong><a href="${link("friends")}">Forest Friends</a><a href="${link("about")}">About &amp; Help</a><a href="${link("feedback")}">Share feedback</a><a href="${link("settings")}">Settings</a></div></div>
      <div class="footer-bottom"><span>Made for gentle progress, not perfection. 🌿</span><span>© ${new Date().getFullYear()} LockIn Grove · Your data stays on this device.</span></div>
    </div></footer>`;
  }
  const pageHero = (eyebrow, title, copy) => `<section class="page-hero"><div class="container"><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p>${copy}</p></div></section>`;
  const btn = (label, href, classes = "btn") => `<a class="${classes}" href="${href}">${label}</a>`;
  function renderHome() {
    return `<section class="hero"><div class="container hero-inner"><div class="hero-copy">
      <span class="eyebrow">A little focus goes a long way</span><h1>Find your <span>focus.</span><br>Grow your grove.</h1>
      <p>A cozy, game-like companion for making study time feel doable—one small win at a time.</p>
      <div class="hero-actions"><a class="btn secondary" href="${link("signup")}">Start Your Journey <span>→</span></a><a class="btn soft" href="${link("dashboard")}">I'm Back</a></div>
      <a class="scroll-cue" href="#grove-flight"><span>↓</span> Explore the focus tunnel</a></div>
      <div class="hero-art" aria-label="A playful planet Earth with forest friends">
        <span class="star s1" aria-hidden="true">✦</span><span class="star s2" aria-hidden="true">✧</span><span class="star s3" aria-hidden="true">✦</span>
        <div class="earth"><div class="earth-sheen"></div></div>
        <span class="hero-animal monkey" tabindex="0" role="button" aria-label="Monkey, tap for a surprise"><img src="images/forest-friends/monkey.png" alt=""></span>
        <span class="hero-animal koala" tabindex="0" role="button" aria-label="Koala, tap for a surprise"><img src="images/forest-friends/koala.png" alt=""></span>
        <span class="hero-animal sheep" tabindex="0" role="button" aria-label="Sheep, tap for a surprise"><img src="images/forest-friends/sheep.png" alt=""></span>
        <span class="hero-animal eagle" tabindex="0" role="button" aria-label="Eagle, tap for a surprise"><img src="images/forest-friends/eagle.png" alt=""></span>
        <span class="hero-animal panda" tabindex="0" role="button" aria-label="Panda, tap for a surprise"><img src="images/forest-friends/panda.png" alt=""></span>
        <span class="hero-animal cat" tabindex="0" role="button" aria-label="Cat, tap for a surprise"><img src="images/forest-friends/cat.png" alt=""></span>
      </div>
      </div></section>
      <section class="grove-flight" id="grove-flight" aria-label="Interactive focus tunnel"><div id="prompt-components-root"></div></section>
      <section class="section" id="how"><div class="container"><div class="section-heading"><span class="eyebrow">Small steps, real roots</span><h2>Focus that grows with you</h2><p>No perfect routines required. Just a few kind nudges to help you begin.</p></div><div class="grid three">
      <article class="card feature-card reveal"><span class="how-number">01</span><div class="feature-icon">🌱</div><h3>Pick a tiny quest</h3><p class="muted">Choose something that feels possible today. Five minutes is a real start.</p></article>
      <article class="card feature-card reveal"><span class="how-number">02</span><div class="feature-icon">⏳</div><h3>Settle into focus</h3><p class="muted">Grow a little tree while you work, with breaks that make room to breathe.</p></article>
      <article class="card feature-card reveal"><span class="how-number">03</span><div class="feature-icon">🌳</div><h3>Notice your growth</h3><p class="muted">Celebrate the sessions, habits, and comeback days that make your forest yours.</p></article></div></div></section>
      <section class="section compact"><div class="container"><div class="section-heading"><span class="eyebrow">A calmer study corner</span><h2>Tools for your real life</h2></div><div class="grid three">
      <a class="card feature-card reveal" href="${link("focus")}" style="text-decoration:none"><div class="feature-icon">🌲</div><h3>Grow a Tree timer</h3><p class="muted">A gentle Pomodoro timer that gives your focus a visible little life.</p></a>
      <a class="card feature-card reveal" href="${link("planner")}" style="text-decoration:none"><div class="feature-icon">🗓️</div><h3>Make a soft plan</h3><p class="muted">Sort your tasks without turning your day into a to-do mountain.</p></a>
      <a class="card feature-card reveal" href="${link("progress")}" style="text-decoration:none"><div class="feature-icon">✨</div><h3>See your roots</h3><p class="muted">Your streaks and wins tell a story, never a score of your worth.</p></a></div></div></section>
      <section class="section"><div class="container grid two"><div class="quote-card"><span class="eyebrow">Your next small win</span><h2>Three days in a row.<br>That's a lovely little grove.</h2><p>Missed a day? Your forest missed you, not your streak.</p>${btn("See today's quests",link("dashboard"),"btn secondary")}</div><div class="card card-tint"><span class="eyebrow">A gentle side quest</span><h2>Our forest friends</h2><p class="muted">Tiny choices can be kind to the world around us, too. Meet the creatures sharing our home.</p>${btn("Meet the friends",link("friends"),"btn soft")}<div style="font-size:3rem;margin-top:12px" aria-hidden="true">🦉 🐝 🦊</div></div></div></section>
      <section class="section compact"><div class="container"><div class="section-heading"><span class="eyebrow">Kind words from our imaginary grove</span><h2>Little notes from fellow growers</h2><p>Demo testimonials—your own experience is the one that matters.</p></div><div class="grid three"><article class="card"><p>“The 10-minute sprint makes starting feel way less intimidating.”</p><strong>— Sam, sample student</strong></article><article class="card"><p>“I like that a missed day doesn't make me feel behind.”</p><strong>— Alex, sample student</strong></article><article class="card"><p>“The tree gives me a reason to put my phone down for a bit.”</p><strong>— Jamie, sample student</strong></article></div></div></section>
      <section class="section compact"><div class="container"><div class="section-heading"><span class="eyebrow">A few things you might wonder</span><h2>Frequently asked</h2></div><div class="card flat">${[
        ["Is LockIn Grove free?", "This is a free local demo. Your activity is saved in this browser on this device."],
        ["What if I miss a day?", "Nothing bad happens. Your habits are still yours, and you can start again whenever you're ready."],
        ["Can I use it without making an account?", "Yes—choose Guest mode. This prototype does not send data to a server."],
        ["Does it block distracting apps?", "No. It offers timers and gentle prompts, but it does not monitor or block apps."]
      ].map(([q,a])=>`<details class="faq-item"><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div></section>`;
  }
  function renderDashboard() {
    const done = todayDone();
    const ordered = (state.questOrder || questSeed.map((quest) => quest.id))
      .map((id) => questSeed.find((quest) => quest.id === id)).filter(Boolean);
    const quests = [...ordered.filter((quest) => !quest.eco).slice(0, 5), questSeed.find((quest) => quest.eco)];
    const count = done.length;
    const percent = Math.min(100, Math.round(count / state.user.goal * 100));
    const greeting = count > 0 ? "Look at you, growing!" : state.lastActive === todayKey() ? "Welcome back to your grove" : "Your forest missed you";
    const completedToday = done.filter((id) => questSeed.some((q) => q.id === id));
    return `${pageHero(dateLabel, `Hi, ${esc(state.user.name)}! ${buddy()}`, "A fresh little patch of day to grow into. Choose one small thing and begin where you are.")}
    <section class="page-content"><div class="container"><div class="dashboard-top">
      <article class="card welcome-card"><div class="card-row"><div><span class="eyebrow">${greeting}</span><h2 style="margin:8px 0">${count ? "Every little win takes root." : "No need to do it all at once."}</h2><p class="muted">Your buddy says: “${count ? "A tiny step still counts as a step!" : "We can start with one small thing. I brought snacks."}”</p></div><div class="buddy-large" aria-hidden="true">${buddy()}</div></div><button class="btn secondary pledge" type="button" id="pledge"><span class="fill"></span><span>🤝 Daily Lock-In Pledge — press &amp; hold</span></button></article>
      <article class="card stat-card"><div class="card-row"><span class="pill gold">🔥 Your streak</span><span style="font-size:1.6rem" aria-hidden="true">🔥</span></div><div><div class="stat-value">${state.streak} <small style="font-size:1rem">days</small></div><span class="muted">Showing up counts</span></div></article>
      <article class="card stat-card"><div class="card-row"><span class="pill">🌿 Daily growth</span><div class="progress-ring" aria-label="${percent}% of daily goal complete"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="41"></circle><circle class="value" cx="50" cy="50" r="41" stroke-dasharray="257.6" stroke-dashoffset="${257.6 - (257.6 * percent / 100)}"></circle></svg><strong>${percent}%</strong></div></div><span class="muted">${count} of ${state.user.goal} quests</span></article>
      </div>
      <div class="grid two" style="margin-top:24px;align-items:start"><section><div class="card-row" style="margin:0 0 14px"><div><span class="eyebrow">Pick what feels doable</span><h2 style="margin:3px 0">Daily Quests</h2></div><button class="btn small soft" id="shuffle-quests" type="button">🔀 Shuffle</button></div>
      <div class="quests">${quests.map((q)=>`<article class="quest ${done.includes(q.id) ? "done" : ""}" data-quest="${q.id}"><button type="button" class="quest-check" aria-label="${done.includes(q.id) ? "Mark incomplete" : "Complete"}: ${q.title}" aria-pressed="${done.includes(q.id)}">${done.includes(q.id) ? "✓" : ""}</button><div><div class="quest-title">${q.icon} ${q.title}</div><div class="quest-meta">${q.detail} · ${q.time} · ${q.level}${q.eco ? " · Eco" : ""}</div></div><span class="quest-xp">+${q.xp} XP</span></article>`).join("")}</div></section>
      <aside class="grid" style="align-content:start"><article class="card"><span class="eyebrow">A forest gift</span><h3>Something for your pocket</h3><p class="muted">A tiny daily surprise, just for stopping by.</p><button id="gift" class="gift icon-btn" style="width:92px;height:80px;font-size:2.7rem" aria-label="Open your forest gift">🎁</button><span class="help">${state.giftClaimed === todayKey() ? "Today's gift is already yours ✨" : "+10 XP surprise"}</span></article>
      <article class="card"><span class="eyebrow">Your day, gently</span><div class="buddy-speech" style="margin-top:10px">“${completedToday.length ? "Look at those roots! Take a breath before the next thing." : "You don't need a perfect plan, just a place to begin."}”</div></article>
      <article class="card card-tint"><span class="pill blue">🌤️ A little outside time</span><h3 style="margin-top:14px">Try the 5-minute nature break</h3><p class="muted">Notice one sound, color, or tiny moving thing. That's the whole quest.</p><a class="btn small soft" href="${link("friends")}">A tiny eco side quest →</a></article></aside></div>
      <div class="card-row" style="margin-top:24px"><span class="muted">Completed quests today: <strong>${count}</strong> · Total XP: <strong>${state.xp}</strong></span><a href="${link("progress")}">See your growing forest →</a></div>
    </div></section>`;
  }
  function renderAuth() {
    return `${pageHero("A cozy place to begin", "Welcome to the Grove", "Make a little space for your focus. No pressure, no perfect streaks—just your own pace.")}
    <section class="page-content"><div class="container form-layout"><div class="card">
      <div class="tabs" role="tablist" aria-label="Account options"><button class="tab" id="signup-tab" role="tab" aria-selected="true" aria-controls="signup-panel">Create account</button><button class="tab" id="login-tab" role="tab" aria-selected="false" aria-controls="signup-panel">Log in</button></div>
      <form id="auth-form" novalidate><input type="hidden" name="mode" value="signup">
        <div class="auth-grid"><div><div class="field"><label for="name">What should we call you?</label><input id="name" name="name" autocomplete="given-name" placeholder="Your name" value="${esc(state.user.name)}"></div>
        <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" placeholder="you@example.com"></div>
        <div class="field"><label for="password">Password</label><div class="password-wrap"><input id="password" name="password" type="password" autocomplete="new-password" minlength="6" placeholder="At least 6 characters"><button class="btn small soft" type="button" id="toggle-password" aria-label="Show password">Show</button></div><span class="help">Demo only: account details stay in this browser.</span></div>
        <div class="field"><label>Choose your forest buddy</label><div class="buddy-picker" role="group" aria-label="Choose your forest buddy">${Object.entries(buddyMap).map(([name,icon])=>`<button class="buddy-choice" type="button" data-buddy="${name}" aria-label="${name}" aria-pressed="${state.user.buddy===name}">${icon}</button>`).join("")}</div></div></div>
        <div><div class="field"><label>What tends to distract you?</label><div class="chips" data-chip-group="distractions">${["Phone","Social media","Gaming","Daydreaming","A bit of everything"].map((item)=>`<button class="chip" type="button" aria-pressed="${state.user.distractions.includes(item)}">${item}</button>`).join("")}</div></div>
        <div class="field"><label for="study-time">When do you study best?</label><select id="study-time" name="studyTime"><option>Early mornings</option><option ${state.user.studyTime==="Afternoons"?"selected":""}>Afternoons</option><option>Evenings</option><option>It changes day to day</option></select></div>
        <div class="field"><label for="daily-goal">Daily focus goal</label><select id="daily-goal" name="goal"><option value="2">2 small wins</option><option value="3" ${state.user.goal===3?"selected":""}>3 small wins</option><option value="4">4 small wins</option><option value="5">5 small wins</option></select></div>
        <p id="auth-error" class="help" role="alert"></p></div></div>
        <div class="card-row"><button type="submit" class="btn">Let's grow together <span>→</span></button><button type="button" class="btn ghost" id="guest-mode">Continue as guest</button></div>
      </form></div><p class="help center" style="margin-top:16px">This is a front-end demo. There is no real account or password service.</p></div></section>`;
  }
  function renderFocus() {
    return `${pageHero("A little room to focus", "Grow a Tree", "Settle into one thing at a time. Your tree grows alongside your focus—breaks are part of growing, too.")}
    <section class="page-content"><div class="container timer-layout"><section class="card timer-card">
      <div class="tree-stage"><div id="tree-plant" class="tree-plant" aria-label="A young tree">🌱</div></div>
      <div class="presets" role="group" aria-label="Focus timer length"><button class="preset" data-minutes="15">15 min</button><button class="preset active" data-minutes="25">25 min</button><button class="preset" data-minutes="45">45 min</button><button class="preset" data-minutes="5" data-break="true">Break · 5</button></div>
      <div class="timer-clock" id="timer-clock" role="timer" aria-live="off">25:00</div><p id="timer-message" class="muted">A good time to begin is whenever you are.</p>
      <div class="timer-actions"><button class="btn" id="timer-start">Start growing</button><button class="btn soft" id="timer-reset">Reset</button><button class="btn ghost" id="timer-giveup">Pause session</button></div>
      </section>
      <aside class="grid"><article class="card ambient-card"><div class="forest-scene" aria-hidden="true">🌲 🌳 🌿</div><span class="eyebrow">Your little forest</span><h2>${state.trees} ${state.trees===1?"tree":"trees"} planted so far</h2><p class="muted">Finish a focus session to add another. If you need to stop early, that's okay. You can try again when you're ready.</p></article>
      <article class="card"><span class="pill gold">💡 A gentle tip</span><p style="margin:13px 0 0">Before you start, pick one tiny thing to work on. You can change your mind later.</p><a href="${link("planner")}">Plan a small task →</a></article></aside></div></section>`;
  }
  function renderPlanner() {
    const plans = [...state.planner].sort((a,b) => Number(a.done)-Number(b.done));
    const priorities = plans.filter((task)=>!task.done).slice(0,3);
    return `${pageHero("Make room for what matters", "Your Planner", "A flexible little landing place for study tasks, breaks, and all the things that make your day yours.")}
    <section class="page-content"><div class="container grid two" style="align-items:start"><section class="card"><div class="card-row"><div><span class="eyebrow">Today · ${dateLabel}</span><h2 style="margin:4px 0">Task garden</h2></div><span class="pill">🌱 ${plans.filter(x=>!x.done).length} growing</span></div>
      <form class="planner-form" id="planner-form"><div class="field"><label for="task-title">Task</label><input required id="task-title" name="title" placeholder="e.g. Review chemistry notes"></div><div class="field"><label for="task-subject">Subject</label><select name="subject" id="task-subject"><option>Study</option><option>Math</option><option>Science</option><option>History</option><option>Language</option><option>Wellbeing</option><option>Other</option></select></div><div class="field"><label for="task-priority">Priority</label><select name="priority" id="task-priority"><option>Medium</option><option>High</option><option>Low</option></select></div><button class="btn small" type="submit">Add task</button></form>
      <div class="divider"></div><div class="planner-list" id="planner-list">${plans.length ? plans.map((task)=>`<article class="plan-item ${task.done?"done":""}" data-plan="${esc(task.id)}" draggable="true"><button class="quest-check plan-toggle" type="button" aria-label="${task.done?"Reopen":"Complete"} ${esc(task.title)}" aria-pressed="${task.done}">${task.done?"✓":""}</button><div><strong>${esc(task.title)}</strong><div class="quest-meta">${esc(task.subject)} · ${esc(task.priority)} priority</div></div><span class="due-date help">${task.date===todayKey()?"Today":esc(task.date||"")}</span><div class="plan-actions"><button class="mini-btn edit-plan" type="button" aria-label="Edit ${esc(task.title)}">Edit</button><button class="mini-btn delete-plan" type="button" aria-label="Delete ${esc(task.title)}">×</button></div></article>`).join("") : `<div class="empty">🌱 Your task garden is ready for its first seed.</div>`}</div></section>
      <aside class="grid" style="align-content:start"><article class="card card-tint"><span class="eyebrow">Keep it kind</span><h2 style="margin:6px 0">Your top 3 today</h2><p class="muted">Three is a suggestion, not a rule.</p>${priorities.length ? `<ol class="priority-list">${priorities.map((x)=>`<li class="priority-item">${esc(x.title)}</li>`).join("")}</ol>` : `<div class="empty">All clear, or ready to add a new seed?</div>`}</article>
      <article class="card"><span class="eyebrow">Little planning note</span><h3>Breaks belong in your plan</h3><p class="muted">A plan with breathing room is a plan you can actually live with.</p><a class="btn small soft" href="${link("timetable")}">Open time table →</a></article>
      <article class="card"><span class="eyebrow">This week</span><p class="muted">A simple week view is growing here. Add a due date to each task as you plan ahead.</p><div class="grid" style="grid-template-columns:repeat(7,1fr);text-align:center">${["M","T","W","T","F","S","S"].map((d,i)=>`<div><span class="help">${d}</span><div class="pill" style="margin-top:6px">${new Date().getDate()+i}</div></div>`).join("")}</div></article></aside></div></section>`;
  }
  const timetableDays = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const timetableHours = Array.from({length:10},(_,i)=>i+8);
  function renderTimetable() {
    const slots = state.timetable;
    const now = new Date();
    const todayIndex = (now.getDay() + 6) % 7;
    const cell = (day,hour) => {
      const value = slots[`${day}-${hour}`];
      const current = timetableDays[todayIndex] === day && now.getHours() === hour;
      return `<div class="slot ${value?`block-${value.type}`:""} ${current?"current-time":""}" role="button" tabindex="0" data-slot="${day}-${hour}" aria-label="${day} ${hour}:00${current?", current time":""}${value?`, ${value.label}`:" empty"}">${value?esc(value.label):""}</div>`;
    };
    return `${pageHero("A rhythm that fits you", "Daily Time Table", "Give your day a friendly shape, with study, rest, and the good bits all in the picture.")}
    <section class="page-content"><div class="container"><div class="card"><div class="card-row"><div><span class="eyebrow">Tap a slot to add or change a block</span><h2 style="margin:4px 0">Your week at a glance</h2></div><div class="card-row"><button class="btn small soft" id="template-exam">Exam week</button><button class="btn small soft" id="template-chill">Chill week</button><button class="btn small ghost" id="clear-timetable">Clear</button></div></div>
      <div class="schedule-legend"><span class="legend"><i></i>Study</span><span class="legend"><i class="break"></i>Break</span><span class="legend"><i class="sleep"></i>Sleep</span><span class="legend"><i class="exercise"></i>Exercise</span><span class="legend"><i class="fun"></i>Fun</span><span class="legend"><i class="focus"></i>Distraction-free</span></div>
      <div class="timetable"><div class="schedule"><div class="time-head">Time</div>${timetableDays.map((d)=>`<div class="day-head">${d}</div>`).join("")}${timetableHours.map((hour)=>`<div class="time-head">${hour}:00</div>${timetableDays.map((day)=>cell(day,hour)).join("")}`).join("")}</div></div>
      <p class="help" style="margin:14px 0 0">Select a cell to choose a block type and label. Drag-and-resize works best in a future connected app; this lightweight demo uses simple tap-to-edit blocks.</p></div></div></section>`;
  }
  function renderProgress() {
    const days = Array.from({length:70},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(69-i));return dateKey(d);});
    const sessions = state.sessions;
    const totalMinutes = sessions.reduce((sum,s)=>sum+s.minutes,0);
    const totalTasks = Object.values(state.completed).reduce((sum,list)=>sum+list.length,0);
    const levels = [{name:"Seed",min:0},{name:"Sprout",min:100},{name:"Sapling",min:250},{name:"Tree",min:500},{name:"Ancient Oak",min:1000}];
    const level = [...levels].reverse().find(x=>state.xp>=x.min) || levels[0];
    const next = levels[levels.indexOf(level)+1];
    const progress = next ? Math.min(100,Math.round((state.xp-level.min)/(next.min-level.min)*100)) : 100;
    const vals = Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const key=dateKey(d);return sessions.filter(s=>s.date===key).reduce((sum,s)=>sum+s.minutes,0);});
    const labels = ["M","T","W","T","F","S","S"];
    const bars = vals.map((v,i)=>`<div class="bar-col"><strong>${v?`${v}m`:""}</strong><div class="bar" style="height:${Math.max(v?9:4,Math.min(135,v*2.7))}px" aria-label="${v} minutes"></div><small>${labels[(new Date().getDay()+i+1)%7]}</small></div>`).join("");
    const badges = [
      ["🌱","First seed",state.xp>=10],["🔥","3-day glow",state.longestStreak>=3],["🌳","Tree planter",state.trees>=1],["🧘","Focus friend",sessions.length>=5],["♻️","Eco buddy",state.ecoCount>=3],["🦉","Night owl",false]
    ];
    return `${pageHero("Every bit of progress is real", "Your Growth", "A look at what you've been nurturing—without grades, pressure, or perfect-day expectations.")}
    <section class="page-content"><div class="container grid" style="gap:22px"><div class="grid four">
      <article class="card stat-card"><span class="pill gold">🔥 Longest streak</span><div class="stat-value">${state.longestStreak}<small style="font-size:1rem"> days</small></div></article>
      <article class="card stat-card"><span class="pill blue">⏱️ Focus time</span><div class="stat-value">${(totalMinutes/60).toFixed(1)}<small style="font-size:1rem"> hrs</small></div></article>
      <article class="card stat-card"><span class="pill">✅ Quests done</span><div class="stat-value">${totalTasks}</div></article>
      <article class="card stat-card"><span class="pill">🌳 Your trees</span><div class="stat-value">${state.trees}</div></article></div>
      <div class="grid two"><article class="card"><div class="card-row"><div><span class="eyebrow">Show-up days</span><h2 style="margin:4px 0">Your growing calendar</h2></div><span class="pill">Last 10 weeks</span></div><div class="heatmap" role="img" aria-label="Activity calendar for the last 70 days">${days.map((day)=>`<span class="heat-cell" data-level="${state.activity[day] ? Math.min(4,Math.max(1,(state.completed[day]||[]).length)) : 0}" title="${day}${state.activity[day]?", you showed up":""}"></span>`).join("")}</div><div class="card-row" style="margin-top:12px"><span class="help">A little</span><span class="help">More roots</span></div></article>
      <article class="card"><span class="eyebrow">This week's focus</span><h2 style="margin:4px 0">Minutes in your grove</h2><div class="bars">${bars}</div><p class="help" style="margin:12px 0 0">Your own completed focus sessions. One minute counts.</p></article></div>
      <div class="grid two"><article class="card"><div class="card-row"><div><span class="eyebrow">Growing with every win</span><h2 style="margin:4px 0">${level.name} level</h2></div><span class="pill gold">${state.xp} XP</span></div><div class="level-progress" aria-label="${progress}% to next level"><span style="width:${progress}%"></span></div><p class="muted" style="margin:10px 0 0">${next?`${Math.max(0,next.min-state.xp)} XP to ${next.name}`:"You've reached Ancient Oak. What a grove!"}</p></article>
      <article class="card"><div class="card-row"><div><span class="eyebrow">A gentle safety net</span><h2 style="margin:4px 0">Rain Day</h2></div><span class="pill blue">${state.rainDay?"Available":"Used"}</span></div><p class="muted">One cozy buffer for a missed day, because life happens. It isn't a reward you have to earn.</p>${state.rainDay?'<button class="btn small soft" id="rain-day">Save my Rain Day</button>':'<span class="help">Your Rain Day is resting for now.</span>'}</article></div>
      <article class="card"><div class="card-row"><div><span class="eyebrow">Little milestones</span><h2 style="margin:4px 0">Badges &amp; beginnings</h2></div><span class="muted">Some are still growing</span></div><div class="grid four" style="margin-top:16px">${badges.map(([icon,name,unlocked])=>`<div class="badge ${unlocked?"":"locked"}"><span class="emoji">${icon}</span><strong>${name}</strong><div class="help">${unlocked?"Unlocked":"Keep growing"}</div></div>`).join("")}</div></article>
      <article class="card card-tint"><div class="card-row"><div><span class="eyebrow">My Forest</span><h2 style="margin:4px 0">Look at all these little trees</h2></div><a href="${link("focus")}">Plant one more →</a></div><div class="forest-grid" style="margin-top:18px">${Array.from({length:Math.min(24,state.trees+8)},(_,i)=>`<span class="forest-tree">${i<state.trees?"🌳":"🌱"}</span>`).join("")}</div></article>
    </div></section>`;
  }
  function renderFriends() {
    const ecoTasks = questSeed.filter(q=>q.eco);
    const facts = ["Pollinators like bees and butterflies help many plants grow. A small flower patch can be a welcome rest stop. 🐝","Wild animals do best when they find their own food. Keeping a respectful distance helps keep everyone safe. 🦊","A reusable bottle can make it easier to skip single-use plastic during your study day. 💧","Trees provide shade and homes for many kinds of life. Even learning about a local tree is a lovely start. 🌳"];
    const factIndex = new Date().getDate() % facts.length;
    return `${pageHero("A tiny side quest for our shared home", "Meet the Forest Friends", "A little curiosity about the nature around us. No guilt, no big homework—just small ways to notice and care.")}
    <section class="page-content"><div class="container grid" style="gap:22px"><div class="grid three">${[
      ["🦊","Give wildlife room","Wild animals have their own needs and routines. Watching quietly from a distance is kinder and safer than feeding or approaching them."],
      ["🐝","Make space for pollinators","Bees and butterflies help plants thrive. A few native flowers or a pesticide-free patch can make a difference locally."],
      ["🌳","Save a little water","Refill a bottle, turn off the tap while brushing, or notice a leak. Small mindful choices add up over time."]
    ].map(([icon,title,text])=>`<article class="card animal-card"><div class="animal-illustration" aria-hidden="true">${icon}</div><h3>${title}</h3><p class="muted">${text}</p></article>`).join("")}</div>
    <div class="grid two"><article class="card"><span class="eyebrow">A little forest fact</span><div id="fact-box" class="fact-box" tabindex="0" role="button" aria-label="Show another forest fact">${facts[factIndex]}</div><p class="help" style="margin:10px 0 0">Tap the card for another fact.</p></article>
    <article class="card"><span class="eyebrow">A tiny pledge, your way</span><h2 style="margin:5px 0 12px">Kindness checklist</h2>${["I'll refill my bottle today","I'll notice one wild thing from a respectful distance","I'll take a short walk or stretch outside","I'll share one kind nature fact"].map((item,i)=>`<label class="pledge-check"><input type="checkbox" data-pledge="${i}" ${state.pledges.includes(i)?"checked":""}>${item}</label>`).join("")}</article></div>
    <article class="card card-tint card-row"><div><span class="eyebrow">Your gentle impact</span><h2 style="margin:4px 0">${state.ecoCount} eco quest${state.ecoCount===1?"":"s"} completed</h2><p class="muted" style="margin:0">Little choices count, without needing to measure them perfectly.</p></div><div style="font-size:3rem">♻️</div></article>
    <article class="card"><div class="card-row"><div><span class="eyebrow">A tiny eco-task</span><h2 style="margin:4px 0">Refill your bottle</h2><p class="muted" style="margin:0">A two-minute reset for you and a little less single-use plastic.</p></div><button class="btn" id="eco-task" ${state.completed[todayKey()]?.includes("eco")?"disabled":""}>${state.completed[todayKey()]?.includes("eco")?"Done for today ✓":"I did this"}</button></div></article>
    </div></section>`;
  }
  function renderFeedback() {
    return `${pageHero("Help this little grove grow", "Share a thought", "A bug, a bright idea, or just a little love—your note helps shape the next version.")}
    <section class="page-content"><div class="container form-layout"><form id="feedback-form" class="card"><div class="field"><label>How's your experience?</label><div class="stars" role="radiogroup" aria-label="Star rating">${[1,2,3,4,5].map(n=>`<button class="star-btn" type="button" data-rating="${n}" aria-label="${n} star${n>1?"s":""}" aria-checked="false" role="radio">★</button>`).join("")}</div><div class="rating-emoji" id="rating-emoji" aria-live="polite">🌱</div></div>
      <div class="field"><label>What kind of note is this?</label><div class="chips" data-chip-group="category">${["Bug","Idea","Love it"].map((x,i)=>`<button type="button" class="chip" aria-pressed="${i===2}">${x}</button>`).join("")}</div></div>
      <div class="field"><label for="feedback-message">Your message</label><textarea id="feedback-message" name="message" required minlength="4" placeholder="Tell us what's on your mind..."></textarea></div>
      <div class="field"><label for="feedback-email">Email (optional)</label><input id="feedback-email" name="email" type="email" placeholder="Only if you'd like a reply"></div><button class="btn" type="submit">Send a little note ✨</button><p class="help" style="margin:12px 0 0">Saved on this device for this demo. No message is sent to a server.</p></form></div></section>`;
  }
  function renderSettings() {
    return `${pageHero("Make the grove feel like yours", "Settings & Profile", "Small preferences, your buddy, and control over the data saved in this browser.")}
    <section class="page-content"><div class="container grid two" style="align-items:start"><section class="grid">
      <article class="card"><span class="eyebrow">Your profile</span><h2 style="margin:5px 0">A familiar face</h2><div class="field"><label for="profile-name">Your name</label><input id="profile-name" value="${esc(state.user.name)}"></div><div class="field"><label>Forest buddy</label><div class="buddy-picker">${Object.entries(buddyMap).map(([name,icon])=>`<button class="buddy-choice" type="button" data-setting-buddy="${name}" aria-label="${name}" aria-pressed="${state.user.buddy===name}">${icon}</button>`).join("")}</div></div><div class="field"><label for="profile-goal">Daily goal</label><select id="profile-goal">${[2,3,4,5].map(n=>`<option value="${n}" ${state.user.goal===n?"selected":""}>${n} small wins</option>`).join("")}</select></div><button class="btn small" id="save-profile">Save profile</button></article>
      <article class="card"><span class="eyebrow">A little atmosphere</span><h2 style="margin:5px 0">Choose your forest</h2><div class="theme-options"><button class="theme-option" data-theme="day" aria-pressed="${state.settings.theme==="day"}">☀️ Day Forest</button><button class="theme-option" data-theme="night" aria-pressed="${state.settings.theme==="night"}">🌙 Night Forest</button></div><div class="divider"></div><label class="pledge-check"><input id="sound-toggle" type="checkbox" ${state.settings.sound?"checked":""}> Sound effects (currently gentle and silent)</label><label class="pledge-check"><input id="reminder-toggle" type="checkbox" ${state.settings.reminders?"checked":""}> Reminder preference (UI only)</label><label class="pledge-check"><input id="motion-toggle" type="checkbox" ${state.settings.reduceMotion?"checked":""}> Reduce motion</label></article></section>
      <aside class="grid" style="align-content:start"><article class="card"><span class="eyebrow">Your data, your device</span><h2 style="margin:5px 0">Take your grove with you</h2><p class="muted">Your demo data lives in localStorage in this browser. Export a copy or reset everything on this device.</p><div class="grid"><button class="btn soft" id="export-data">⬇ Export my data</button><button class="btn ghost" id="reset-data">Reset local data</button></div></article><article class="card card-tint"><h3>Privacy note</h3><p class="muted">This is a front-end prototype. Sign up is simulated; no real authentication, notifications, or cloud backup is connected.</p></article><article class="card"><span class="eyebrow">Want to share an idea?</span><p class="muted">The grove grows better when we listen.</p><a class="btn small soft" href="${link("feedback")}">Send feedback</a></article></aside></div></section>`;
  }
  function renderAbout() {
    return `${pageHero("A softer kind of productivity", "About & Help", "LockIn Grove is a gentle study companion that makes it easier to begin, return, and notice your own progress.")}
    <section class="page-content"><div class="container grid" style="gap:22px"><div class="grid two"><article class="card card-tint"><span class="eyebrow">Our mission</span><h2 style="margin:5px 0">Grow focus without growing pressure.</h2><p class="muted">We believe focus is a practice, not a personality trait. Tiny, achievable steps can make a hard start feel softer—and a comeback can be its own kind of progress.</p></article><article class="card"><div style="font-size:3rem">🌱</div><h3>What this demo does</h3><p class="muted">Offers daily quests, a focus timer, planning tools, streaks, and small nature-positive nudges. Everything is saved locally in your browser.</p><a href="${link("signup")}">Start as a guest →</a></article></div>
      <article class="card"><span class="eyebrow">When focus feels tricky</span><h2 style="margin:5px 0">A few gentle ideas</h2><div class="grid three"><div><h3>Make the start smaller</h3><p class="muted">Try opening the book or setting a 5-minute timer. You can decide what comes next once you start.</p></div><div><h3>Change your surroundings</h3><p class="muted">Move your phone a little farther away, or clear just enough space for one task.</p></div><div><h3>Let breaks be breaks</h3><p class="muted">Stretch, drink water, or look outside. Rest isn't a reward you need to earn.</p></div></div></article>
      <article class="card" style="border-left:6px solid var(--sun)"><span class="eyebrow">A kind support note</span><h2 style="margin:5px 0">You don't have to figure it out alone.</h2><p class="muted">If you feel overwhelmed by habits you can't control, talking to a counselor or someone you trust can help. You deserve support that feels safe and respectful.</p><p class="muted" style="margin-bottom:0">LockIn Grove is a small study companion, not a substitute for professional care.</p></article>
      <div class="center">${btn("Back to today's grove",link("dashboard"),"btn")}</div></div></section>`;
  }
  function render404() {
    return `<section class="page-content error-page"><div><span class="lost-bunny" aria-hidden="true">🐰</span><span class="eyebrow" style="display:block">A little detour</span><h1>Looks like we hopped off trail.</h1><p class="muted">This page isn't in the grove—but you can always find your way back.</p>${btn("Back to the grove",link("home"),"btn secondary")}</div></section>`;
  }

  const renderers = { home: renderHome, auth: renderAuth, dashboard: renderDashboard, focus: renderFocus, planner: renderPlanner, timetable: renderTimetable, progress: renderProgress, friends: renderFriends, feedback: renderFeedback, settings: renderSettings, about: renderAbout, "404": render404 };
  function mountPage() {
    document.body.classList.toggle("night", state.settings.theme === "night");
    document.body.classList.toggle("reduce-motion", state.settings.reduceMotion);
    const app = $("#app");
    if (app) app.innerHTML = (renderers[page] || render404)();
    renderHeader();
    renderFooter();
    bindCommon();
    bindPage();
    revealObserver();
    if (!sessionStorage.getItem("grove-welcomed") && page === "dashboard") {
      sessionStorage.setItem("grove-welcomed", "1");
      setTimeout(() => toast(state.giftClaimed === todayKey() ? "Welcome back. Your forest missed you." : "Welcome back! There's a Forest Gift waiting for you."), 450);
    }
  }
  function bindCommon() {
    $$(".hero-animal").forEach((animal) => {
      const surprise = () => { animal.animate([{transform:"scale(1)"},{transform:"scale(1.3) rotate(-8deg)"},{transform:"scale(1)"}], {duration:420}); burst(animal); };
      animal.addEventListener("click", surprise);
      animal.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); surprise(); } });
    });
    if (matchMedia("(hover:hover) and (pointer:fine)").matches && !state.settings.reduceMotion) {
      const cursor = document.createElement("span"); cursor.className="cursor-leaf"; cursor.textContent="🍃"; document.body.append(cursor);
      document.addEventListener("pointermove",(event)=>{cursor.style.left=`${event.clientX}px`;cursor.style.top=`${event.clientY}px`;});
    }
  }
  function revealObserver() {
    const nodes = $$(".reveal");
    if (!("IntersectionObserver" in window)) { nodes.forEach(node=>node.classList.add("visible")); return; }
    const observer = new IntersectionObserver((entries)=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}}),{threshold:.12});
    nodes.forEach(node=>observer.observe(node));
  }
  function bindPage() {
    if (page === "auth") bindAuth();
    if (page === "dashboard") bindDashboard();
    if (page === "focus") bindFocus();
    if (page === "planner") bindPlanner();
    if (page === "timetable") bindTimetable();
    if (page === "progress") bindProgress();
    if (page === "friends") bindFriends();
    if (page === "feedback") bindFeedback();
    if (page === "settings") bindSettings();
  }
  function bindAuth() {
    const form = $("#auth-form");
    const mode = $('input[name="mode"]',form);
    const signupTab=$("#signup-tab"), loginTab=$("#login-tab");
    const setMode = (value) => {
      mode.value=value;
      signupTab.setAttribute("aria-selected",String(value==="signup"));
      loginTab.setAttribute("aria-selected",String(value==="login"));
      $("#name").closest(".field").hidden=value==="login";
      $(".buddy-picker").closest(".field").hidden=value==="login";
      $('[data-chip-group="distractions"]').closest(".field").hidden=value==="login";
      $("#study-time").closest(".field").hidden=value==="login";
      $("#daily-goal").closest(".field").hidden=value==="login";
      $("#password").autocomplete=value==="login"?"current-password":"new-password";
      $("button[type=submit]",form).innerHTML=value==="login"?"Log in to your grove →":"Let's grow together →";
    };
    signupTab.addEventListener("click",()=>setMode("signup")); loginTab.addEventListener("click",()=>setMode("login"));
    $("#toggle-password").addEventListener("click",(event)=>{const input=$("#password");const visible=input.type==="text";input.type=visible?"password":"text";event.currentTarget.textContent=visible?"Show":"Hide";event.currentTarget.setAttribute("aria-label",visible?"Show password":"Hide password");});
    $$(".buddy-choice",form).forEach(button=>button.addEventListener("click",()=>{$$(".buddy-choice",form).forEach(x=>x.setAttribute("aria-pressed","false"));button.setAttribute("aria-pressed","true");}));
    $$('[data-chip-group="distractions"] .chip',form).forEach(chip=>chip.addEventListener("click",()=>chip.setAttribute("aria-pressed",String(chip.getAttribute("aria-pressed")!=="true"))));
    form.addEventListener("submit",(event)=>{
      event.preventDefault();
      const data=new FormData(form);const error=$("#auth-error");error.textContent="";
      const email=String(data.get("email")||"");const password=String(data.get("password")||"");
      if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){error.textContent="Add a valid email address to continue.";$("#email").focus();return;}
      if(password.length<6){error.textContent="Use at least 6 characters for your password.";$("#password").focus();return;}
      if(mode.value==="signup"){
        const selected=$$(".buddy-choice[aria-pressed=true]",form)[0];
        state.user={...state.user,name:String(data.get("name")||"Friend").trim()||"Friend",buddy:selected?.dataset.buddy||"Bunny",goal:Number(data.get("goal")||3),studyTime:String(data.get("studyTime")||"Afternoons"),distractions:$$('[data-chip-group="distractions"] .chip[aria-pressed=true]',form).map(x=>x.textContent)};
      }
      markActivity();save();toast(mode.value==="login"?"Welcome back to your grove!":"Your grove is ready to grow!");location.href=link("dashboard");
    });
    $("#guest-mode").addEventListener("click",()=>{markActivity();toast("Welcome, guest grower!");location.href=link("dashboard");});
  }
  function bindDashboard() {
    $$(".quest-check").forEach(button=>button.addEventListener("click",()=>{
      const item=button.closest("[data-quest]");const id=item.dataset.quest;const done=todayDone();const quest=questSeed.find(q=>q.id===id);
      if(done.includes(id)){state.completed[todayKey()]=done.filter(x=>x!==id);state.xp=Math.max(0,state.xp-(quest?.xp||10));if(quest?.eco)state.ecoCount=Math.max(0,state.ecoCount-1);save();mountPage();toast("Quest tucked away. You can pick it up again anytime.");return;}
      state.completed[todayKey()]=[...done,id];state.xp+=quest?.xp||10;if(quest?.eco)state.ecoCount+=1;markActivity();save();burst(button);mountPage();toast("A little win took root! +" +(quest?.xp||10)+" XP");
    }));
    $("#shuffle-quests").addEventListener("click",()=>{const ids=questSeed.filter((q)=>!q.eco).map((q)=>q.id).sort(()=>Math.random()-.5);state.questOrder=[...ids,"eco"];save();mountPage();toast("A fresh mix of little wins is ready.");burst($("#shuffle-quests"));});
    $("#gift").addEventListener("click",(event)=>{if(state.giftClaimed===todayKey()){toast("You already opened today's gift. Enjoy it!");return;}state.giftClaimed=todayKey();state.xp+=10;markActivity();save();event.currentTarget.textContent="🎉";burst(event.currentTarget);toast("A forest gift! +10 XP, just for stopping by.");event.currentTarget.disabled=true;});
    const pledge=$("#pledge");let pledged=false;let holdTimer;
    const start=()=>{if(pledged)return;pledge.classList.add("holding");holdTimer=setTimeout(()=>{pledged=true;state.pledges.push(todayKey());addXp(5);pledge.classList.remove("holding");pledge.innerHTML="<span>🌿</span><span>Pledge made — one step at a time!</span>";burst(pledge);toast("Your kind promise is planted. +5 XP");},1500);};
    const stop=()=>{clearTimeout(holdTimer);if(!pledged)pledge.classList.remove("holding");};
    pledge.addEventListener("pointerdown",start);["pointerup","pointerleave","pointercancel"].forEach(type=>pledge.addEventListener(type,stop));pledge.addEventListener("keydown",(event)=>{if(event.key===" "||event.key==="Enter"){event.preventDefault();start();}});pledge.addEventListener("keyup",stop);
  }
  function bindFocus() {
    let duration=25*60, remaining=duration, timer=null, isBreak=false;
    const clock=$("#timer-clock"), plant=$("#tree-plant"), message=$("#timer-message"), start=$("#timer-start");
    const update=()=>{clock.textContent=`${String(Math.floor(remaining/60)).padStart(2,"0")}:${String(remaining%60).padStart(2,"0")}`;const ratio=1-remaining/duration;plant.style.transform=`scale(${.72+ratio*.58})`;plant.textContent=ratio>.7?"🌳":ratio>.35?"🌿":"🌱";};
    const stopTimer=(wilt=false)=>{clearInterval(timer);timer=null;start.disabled=false;start.textContent="Start growing";plant.classList.remove("growing");if(wilt){plant.classList.add("wilt");message.textContent="A pause is okay. Your little tree will be here when you're ready.";setTimeout(()=>plant.classList.remove("wilt"),1800);}};
    const finish=()=>{stopTimer();remaining=0;update();if(!isBreak){state.sessions.push({date:todayKey(),minutes:duration/60});state.trees+=1;state.xp+=20;markActivity();save();message.textContent="You did it! A new tree has taken root in your forest. +20 XP";burst(plant);}else message.textContent="Break complete. Ready when you are.";toast(isBreak?"Break complete.":"Focus session planted! +20 XP");};
    $$(".preset").forEach(button=>button.addEventListener("click",()=>{stopTimer();$$(".preset").forEach(x=>x.classList.remove("active"));button.classList.add("active");isBreak=button.dataset.break==="true";duration=Number(button.dataset.minutes)*60;remaining=duration;message.textContent=isBreak?"Take a little breather.":"A good time to begin is whenever you are.";plant.textContent="🌱";update();}));
    start.addEventListener("click",()=>{if(timer)return;start.disabled=true;start.textContent="Growing…";plant.classList.add("growing");message.textContent=isBreak?"Your break is underway.":"One thing at a time. You have got this.";timer=setInterval(()=>{remaining-=1;update();if(remaining<=0)finish();},1000);});
    $("#timer-reset").addEventListener("click",()=>{stopTimer();remaining=duration;update();message.textContent="Fresh start, no worries."});
    $("#timer-giveup").addEventListener("click",()=>{if(timer){stopTimer(true);message.textContent="Session paused. That effort still matters.";toast("Paused gently. No lost progress.");}else{remaining=duration;update();message.textContent="All set for whenever you want to begin.";plant.classList.remove("wilt");}});
    document.addEventListener("visibilitychange",()=>{if(document.hidden&&timer){stopTimer(true);message.textContent="You stepped away, and that's okay. Your tree is taking a gentle rest.";toast("Timer paused while you stepped away.");}});
    update();
  }
  function bindPlanner() {
    const list=$("#planner-list");
    $("#planner-form").addEventListener("submit",(event)=>{event.preventDefault();const data=new FormData(event.currentTarget);const title=String(data.get("title")).trim();if(!title)return;state.planner.push({id:`task-${Date.now()}`,title,subject:String(data.get("subject")),priority:String(data.get("priority")),date:todayKey(),done:false});save();mountPage();toast("A new task seed is planted.");});
    list.addEventListener("click",(event)=>{
      const row=event.target.closest("[data-plan]");if(!row)return;const task=state.planner.find(x=>x.id===row.dataset.plan);if(!task)return;
      if(event.target.closest(".plan-toggle")){task.done=!task.done;if(task.done){state.xp+=5;markActivity();toast("One task complete. +5 XP");}save();mountPage();}
      if(event.target.closest(".delete-plan")){state.planner=state.planner.filter(x=>x.id!==task.id);save();mountPage();toast("Task removed. Your list has a little more room.");}
      if(event.target.closest(".edit-plan")){const changed=prompt("Update this task",task.title);if(changed===null)return;if(!changed.trim()){toast("A task needs a name to stay in the garden.",false);return;}task.title=changed.trim();save();mountPage();toast("Task updated.");}
    });
    let dragging=null;
    list.addEventListener("dragstart",(event)=>{const row=event.target.closest("[data-plan]");if(!row)return;dragging=row;row.classList.add("dragging");event.dataTransfer.effectAllowed="move";});
    list.addEventListener("dragend",()=>{dragging?.classList.remove("dragging");dragging=null;});
    list.addEventListener("dragover",(event)=>{event.preventDefault();const target=event.target.closest("[data-plan]");if(target&&dragging&&target!==dragging){const rect=target.getBoundingClientRect();list.insertBefore(dragging,event.clientY<rect.top+rect.height/2?target:target.nextSibling);}});
    list.addEventListener("drop",(event)=>{event.preventDefault();const ids=$$("[data-plan]",list).map(x=>x.dataset.plan);state.planner.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));save();});
  }
  function bindTimetable() {
    const types=["study","break","sleep","exercise","fun","focus"];
    const setSlot=(key,type,label)=>{if(!type){delete state.timetable[key];return;}state.timetable[key]={type,label};};
    $$(".slot").forEach(slot=>{
      const edit=()=>{const key=slot.dataset.slot;const current=state.timetable[key];const answer=prompt(`Block type: ${types.join(", ")}. Type "clear" to remove.`,current?`${current.type}|${current.label}`:"study|Study");if(answer===null)return;if(answer.toLowerCase()==="clear"){setSlot(key,null);save();mountPage();return;}const [type,...label]=answer.split("|");if(!types.includes(type.trim().toLowerCase())){toast("Choose a block type shown in the legend.",false);return;}const val=type.trim().toLowerCase();setSlot(key,val,label.join("|").trim()||titleCase(val));save();mountPage();};
      slot.addEventListener("click",edit);slot.addEventListener("keydown",(event)=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();edit();}});
    });
    const schedule = $(".schedule");
    let dragStart = null;
    schedule.addEventListener("pointerdown",(event)=>{const slot=event.target.closest(".slot");if(slot)dragStart=slot;});
    schedule.addEventListener("pointerup",(event)=>{
      const end=event.target.closest(".slot");
      if(!dragStart||!end||dragStart===end)return;
      const [startDay,startHour]=dragStart.dataset.slot.split("-");
      const [endDay,endHour]=end.dataset.slot.split("-");
      if(startDay!==endDay){dragStart=null;return;}
      const from=Math.min(Number(startHour),Number(endHour)),to=Math.max(Number(startHour),Number(endHour));
      const answer=prompt(`Create a block from ${from}:00 to ${to+1}:00. Type: ${types.join(", ")}`, "focus|Distraction-free");
      if(answer){const [type,...label]=answer.split("|");if(!types.includes(type.trim().toLowerCase()))toast("Choose a block type shown in the legend.",false);else for(let hour=from;hour<=to;hour++)setSlot(`${startDay}-${hour}`,type.trim().toLowerCase(),label.join("|").trim()||titleCase(type.trim()));save();mountPage();}
      dragStart=null;
    });
    function template(mode){state.timetable={};const patterns=mode==="exam"?{Mon:[[9,"Study"],[10,"Study"],[12,"Break"],[14,"Focus"]],Tue:[[9,"Study"],[11,"Break"],[13,"Study"],[15,"Focus"]],Wed:[[10,"Study"],[12,"Break"],[14,"Study"]],Thu:[[9,"Focus"],[11,"Study"],[13,"Break"],[15,"Study"]],Fri:[[9,"Study"],[11,"Break"],[13,"Focus"]]}:{Mon:[[9,"Study"],[11,"Break"],[13,"Fun"],[15,"Exercise"]],Tue:[[10,"Study"],[12,"Break"],[14,"Fun"]],Wed:[[9,"Study"],[11,"Exercise"],[14,"Fun"]],Thu:[[10,"Study"],[12,"Break"],[15,"Exercise"]],Fri:[[9,"Study"],[12,"Fun"],[15,"Break"]],Sat:[[10,"Fun"],[14,"Exercise"]],Sun:[[11,"Fun"],[14,"Break"]]};
      Object.entries(patterns).forEach(([day,blocks])=>blocks.forEach(([hour,label])=>setSlot(`${day}-${hour}`,label==="Focus"?"focus":label.toLowerCase(),label)));save();mountPage();toast(`${mode==="exam"?"Exam":"Chill"} week planted. Make it yours!`);}
    $("#template-exam").addEventListener("click",()=>template("exam"));$("#template-chill").addEventListener("click",()=>template("chill"));
    $("#clear-timetable").addEventListener("click",()=>{if(confirm("Clear all timetable blocks?")){state.timetable={};save();mountPage();toast("Your timetable is clear.");}});
  }
  function bindProgress() {
    $("#rain-day")?.addEventListener("click",()=>{toast("Your Rain Day is a soft buffer for a missed day, not something to spend today.");});
  }
  function bindFriends() {
    const facts=["Pollinators like bees and butterflies help many plants grow. A small flower patch can be a welcome rest stop. 🐝","Wild animals do best when they find their own food. Keeping a respectful distance helps keep everyone safe. 🦊","A reusable bottle can make it easier to skip single-use plastic during your study day. 💧","Trees provide shade and homes for many kinds of life. Even learning about a local tree is a lovely start. 🌳"];
    $("#fact-box").addEventListener("click",()=>{$("#fact-box").textContent=facts[Math.floor(Math.random()*facts.length)];});
    $("#fact-box").addEventListener("keydown",(event)=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();$("#fact-box").click();}});
    $$("[data-pledge]").forEach(box=>box.addEventListener("change",()=>{const id=Number(box.dataset.pledge);state.pledges=box.checked?[...new Set([...state.pledges,id])]:state.pledges.filter(x=>x!==id);save();}));
    $("#eco-task").addEventListener("click",()=>{const done=state.completed[todayKey()]||[];if(done.includes("eco")){toast("Your eco quest is already complete today.");return;}state.completed[todayKey()]=[...done,"eco"];state.ecoCount+=1;state.xp+=10;markActivity();save();burst($("#eco-task"));mountPage();toast("A kind little choice. +10 XP");});
  }
  function bindFeedback() {
    let rating=0,category="Love it";
    const faces=["🌱","🙁","😕","🙂","😊","🤩"];
    $$(".star-btn").forEach(button=>button.addEventListener("click",()=>{rating=Number(button.dataset.rating);$$(".star-btn").forEach(star=>{const active=Number(star.dataset.rating)<=rating;star.classList.toggle("active",active);star.setAttribute("aria-checked",String(Number(star.dataset.rating)===rating));});$("#rating-emoji").textContent=faces[rating];}));
    $$('[data-chip-group="category"] .chip').forEach(button=>button.addEventListener("click",()=>{category=button.textContent;$$('[data-chip-group="category"] .chip').forEach(x=>x.setAttribute("aria-pressed",String(x===button)));}));
    $("#feedback-form").addEventListener("submit",(event)=>{event.preventDefault();const data=new FormData(event.currentTarget);const message=String(data.get("message")).trim();if(rating<1){toast("Choose a star rating before you send your note.",false);return;}if(message.length<4){$("#feedback-message").focus();return;}state.feedback.push({rating,category,message,email:String(data.get("email")||""),date:new Date().toISOString()});save();event.currentTarget.reset();rating=0;$$(".star-btn").forEach(x=>{x.classList.remove("active");x.setAttribute("aria-checked","false");});$("#rating-emoji").textContent="🌱";burst($("#feedback-form"));toast("Your note is tucked safely into this browser. Thank you!");});
  }
  function bindSettings() {
    $$("[data-setting-buddy]").forEach(button=>button.addEventListener("click",()=>{$$("[data-setting-buddy]").forEach(x=>x.setAttribute("aria-pressed",String(x===button)));}));
    $("#save-profile").addEventListener("click",()=>{const name=$("#profile-name").value.trim();if(!name){toast("Add a name, or keep your current one.",false);$("#profile-name").focus();return;}state.user.name=name;state.user.goal=Number($("#profile-goal").value);state.user.buddy=$("[data-setting-buddy][aria-pressed=true]")?.dataset.settingBuddy||state.user.buddy;save();toast("Profile saved. Feeling right at home!");});
    $$(".theme-option").forEach(button=>button.addEventListener("click",()=>{state.settings.theme=button.dataset.theme;save();document.body.classList.toggle("night",state.settings.theme==="night");$$(".theme-option").forEach(x=>x.setAttribute("aria-pressed",String(x===button)));toast(`${titleCase(button.dataset.theme)} Forest is ready.`);}));
    $("#sound-toggle").addEventListener("change",(event)=>{state.settings.sound=event.target.checked;save();toast("Preference saved. Sound effects are not connected in this demo.");});
    $("#reminder-toggle").addEventListener("change",(event)=>{state.settings.reminders=event.target.checked;save();toast("Reminder preference saved. No notifications are sent.");});
    $("#motion-toggle").addEventListener("change",(event)=>{state.settings.reduceMotion=event.target.checked;document.body.classList.toggle("reduce-motion",event.target.checked);save();toast("Motion preference saved.");});
    $("#export-data").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const anchor=document.createElement("a");anchor.href=url;anchor.download="lockin-grove-data.json";anchor.click();URL.revokeObjectURL(url);toast("Your grove data was exported.");});
    $("#reset-data").addEventListener("click",()=>{if(!confirm("Reset all LockIn Grove data saved in this browser? This cannot be undone."))return;localStorage.removeItem(STORE_KEY);state=initialState();save();toast("A fresh little grove is ready.");setTimeout(()=>location.reload(),350);});
  }
  mountPage();
})();
