(() => {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const waUrl = text => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;

  // Contact details from config
  $$("[data-phone]").forEach(el => (el.textContent = S.phone));
  $$("[data-tel]").forEach(el => (el.href = "tel:" + S.phoneIntl));
  $$("[data-address]").forEach(el => (el.textContent = S.address));
  $$("[data-wa]").forEach(el => { el.href = waUrl("Hi Busani, I need a plumber."); el.target = "_blank"; el.rel = "noopener"; });
  $("#reviews-link").href = S.reviewsUrl;
  $$("[data-rating-date]").forEach(el => (el.textContent = S.ratingDate));
  $("#directions").href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(S.address);

  // Open / closed now (South African time) and the hours table
  const sa = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-ZA", { weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Africa/Johannesburg" })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    return { day, time: `${p.hour.padStart(2, "0")}:${p.minute}` };
  };
  function status() {
    const { day, time } = sa(), [, open, close] = S.hours[day];
    const el = $("#open-now"), txt = $("#open-text");
    const isOpen = time >= open && time < close;
    el.classList.toggle("is-open", isOpen);
    if (isOpen) txt.textContent = `Open now until ${close}. Call or WhatsApp.`;
    else {
      const next = time < open ? ["today", open] : [S.hours[(day + 1) % 7][0], S.hours[(day + 1) % 7][1]];
      txt.textContent = `Closed now. Opens ${next[0]} at ${next[1]}. WhatsApp us any time.`;
    }
    $("#hours-rows").innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i =>
      `<tr${i === day ? ' class="today"' : ""}><th scope="row">${S.hours[i][0]}</th><td>${S.hours[i][1]} – ${S.hours[i][2]}</td></tr>`).join("");
  }
  status(); setInterval(status, 60000);

  // Problems: what to do now
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const PROBLEMS = [
    { id: "blocked", label: "Blocked drain",
      icon: icon('<path d="M4 7h16v4a8 8 0 0 1-16 0z"/><path d="M12 19v2M9 11h6"/>'),
      steps: ["Stop running water into that drain or sink.", "Don't flush a blocked toilet again. It will overflow.", "Don't pour in more drain cleaner. It can damage pipes and burn whoever opens the drain.", "A plunger is fine for a sink. Stop if it doesn't clear after a few tries."] },
    { id: "burst", label: "Burst pipe",
      icon: icon('<path d="M3 9h7l2 2 2-2h7M3 15h18"/><path d="M12 3v3M8 4l1.5 2.5M16 4l-1.5 2.5"/>'),
      steps: ["Close the main water valve, usually near the meter at the front of the yard.", "Open the lowest tap in the house to drain the pipes.", "Move furniture and valuables out of the water.", "Take photos for your insurance."],
      warn: "If water is near plugs, lights or the DB board, switch off the electricity at the main switch first." },
    { id: "geyser", label: "Geyser trouble",
      icon: icon('<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M10 8h4M12 13v4"/>'),
      steps: ["Switch the geyser off at the DB board.", "Close the cold-water valve going into the geyser.", "Open a hot tap to release the pressure.", "Water steaming hot from the tap? The geyser is overheating. Switch it off and call."],
      warn: "Never touch a leaking geyser while its electricity is on." },
    { id: "leak", label: "Hidden leak",
      icon: icon('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M10 15a2 2 0 0 0 2 2"/>'),
      steps: ["Close every tap in the house.", "Read the water meter, wait 15 minutes, read it again. If it moved, you have a leak.", "Check if a toilet keeps running into the bowl.", "Look for damp patches or bubbling paint."] },
    { id: "toilet", label: "Toilet problem",
      icon: icon('<path d="M6 4h7v7H6zM4 11h16a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM9 17l-1 4h8l-1-4"/>'),
      steps: ["Close the small valve on the wall behind the toilet.", "Lift the cistern lid. Check the flapper seals and the float isn't stuck.", "A running toilet wastes thousands of litres a day, so call if it doesn't stop."] },
    { id: "tap", label: "Dripping tap",
      icon: icon('<path d="M4 8h9a3 3 0 0 1 3 3v2M10 5v3M7 5h6"/><path d="M16 17s1.5 1.7 1.5 2.7a1.5 1.5 0 0 1-3 0c0-1 1.5-2.7 1.5-2.7z"/>'),
      steps: ["Close the valve under the basin, if there is one.", "Put a cloth in the sink so small parts don't fall down the drain.", "WhatsApp a photo of the tap so Busani brings the right washer or cartridge."] }
  ];
  const EXTRA_JOBS = ["Shower install / repair", "Sewer problem", "Renovation", "Something else"];

  const picker = $("#picker"), panel = $("#panel");
  picker.innerHTML = PROBLEMS.map((p, i) =>
    `<button class="pick" role="tab" id="tab-${p.id}" aria-controls="panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-id="${p.id}">${p.icon}${p.label}</button>`).join("");

  function show(id) {
    const p = PROBLEMS.find(x => x.id === id);
    $$(".pick", picker).forEach(b => { const on = b.dataset.id === id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    panel.setAttribute("aria-labelledby", "tab-" + id);
    panel.innerHTML = `
      <div class="panel-now">
        <h3>${p.label}: do this now</h3>
        <ol>${p.steps.map(s => `<li>${s}</li>`).join("")}</ol>
        ${p.warn ? `<p class="warn"><b>Safety first.</b> ${p.warn}</p>` : ""}
        <p class="small">General safety tips, not professional advice. If you're unsure, don't touch it. Call instead.</p>
      </div>
      <div class="panel-us">
        <h3>Then let Busani fix it</h3>
        <p class="price">Send a photo for a quote. You agree on the price before work starts.</p>
        <a class="btn btn-call" href="tel:${S.phoneIntl}">Call ${S.phone}</a>
        <a class="btn btn-ghost" href="#q-h" data-book="${p.label}">Get a quote for this</a>
      </div>`;
  }
  picker.addEventListener("click", e => { const b = e.target.closest(".pick"); if (b) show(b.dataset.id); });
  picker.addEventListener("keydown", e => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    const btns = $$(".pick", picker), i = btns.indexOf(document.activeElement);
    const n = btns[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + btns.length) % btns.length];
    n.focus(); show(n.dataset.id); e.preventDefault();
  });
  panel.addEventListener("click", e => { const a = e.target.closest("[data-book]"); if (a) $("#q-job").value = a.dataset.book; });
  show(PROBLEMS[0].id);

  // Quote form → WhatsApp
  const job = $("#q-job");
  job.innerHTML = `<option value="">Choose…</option>` +
    PROBLEMS.map(p => `<option>${p.label}</option>`).join("") + EXTRA_JOBS.map(j => `<option>${j}</option>`).join("");
  $("#area-options").innerHTML = S.areas.map(a => `<option value="${a}">`).join("");

  function check(fields) {
    let bad = null;
    fields.forEach(el => {
      const ok = el.type === "checkbox" ? el.checked : el.value.trim().length > 1;
      el.setAttribute("aria-invalid", !ok);
      if (!ok && !bad) bad = el;
    });
    if (bad) bad.focus();
    return !bad;
  }

  $("#quote").addEventListener("submit", e => {
    e.preventDefault();
    const m = $("#q-msg");
    if (!check([job, $("#q-area"), $("#q-name"), $("#q-ok")])) { m.className = "hint err"; m.textContent = "Please fill in the highlighted field."; return; }
    const f = new FormData(e.target);
    const text = `Hi Busani, I need a quote (from your website).\nProblem: ${f.get("job")}\nArea: ${f.get("area")}\nName: ${f.get("name")}\nI'll send a photo next.`;
    const url = waUrl(text);
    const w = window.open(url, "_blank"); if (w) w.opener = null;
    m.className = "hint ok";
    m.innerHTML = w ? `WhatsApp opened. Press send, then add a photo. <a href="${url}" target="_blank" rel="noopener">Open again</a>`
                    : `<a href="${url}" target="_blank" rel="noopener">Tap here to open WhatsApp</a>, press send, then add a photo.`;
  });

  // Area checker
  const list = $("#area-list"), q = $("#area-q"), res = $("#area-res");
  const norm = s => s.toLowerCase().replace(/[^a-z]/g, "");
  function renderAreas(term = "") {
    const t = norm(term);
    list.innerHTML = `<div><h3>Soweto and nearby</h3><p>${S.areas.map(x => t && norm(x).includes(t) ? `<mark>${x}</mark>` : x).join(", ")}</p></div>`;
  }
  q.addEventListener("input", () => {
    const t = norm(q.value); renderAreas(q.value);
    if (t.length < 3) { res.textContent = ""; res.className = "area-res"; return; }
    const hit = S.areas.find(x => norm(x).includes(t) || t.includes(norm(x)));
    res.className = "area-res" + (hit ? " ok" : "");
    res.innerHTML = hit ? `Yes, Busani works in ${hit}. <a href="tel:${S.phoneIntl}">Call ${S.phone}</a>`
                        : `Not on the list, but ask. <a href="tel:${S.phoneIntl}">Call ${S.phone}</a> and Busani will tell you.`;
  });
  renderAreas();

  // Map loads only on request (no Google cookies until then)
  $("#map-load").addEventListener("click", () => {
    const m = $("#map");
    m.classList.add("loaded");
    m.innerHTML = `<iframe title="Map to Busani Plumbing, Glen Ridge" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(S.address)}&output=embed"></iframe>`;
  });
})();
