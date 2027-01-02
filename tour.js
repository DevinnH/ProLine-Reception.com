(function () {
  "use strict";

  if (window.__PROLINE_TOUR_LOADED__) return;
  window.__PROLINE_TOUR_LOADED__ = true;

  var STORAGE_PREFIX = "proline_crm_tour_v1_";
  var STYLE_ID = "proline-tour-styles";
  var ROOT_ID = "proline-tour-root";
  var LAUNCHER_ID = "proline-tour-launcher";
  var DOCK_ID = "proline-floating-dock";
  var BILLING_ID = "proline-billing-btn";
  var BILLING_URL = "https://proline-reception.com/billing.html";

  function getLocationId() {
    var m = window.location.pathname.match(/\/location\/([^\/]+)/);
    return m ? m[1] : null;
  }

  function isSubAccountPage() {
    return Boolean(getLocationId());
  }

  function storageKey() {
    return STORAGE_PREFIX + (getLocationId() || "default");
  }

  function findSidebarItem(ids, hrefFragment, textMatches) {
    for (var i = 0; i < ids.length; i++) {
      var byId = document.getElementById(ids[i]);
      if (byId && byId.offsetParent !== null) return byId;
    }
    var links = document.querySelectorAll("nav a, aside a, #sidebar-v2 a, [class*='sidebar'] a");
    for (var j = 0; j < links.length; j++) {
      var a = links[j];
      if (!a || a.offsetParent === null) continue;
      var href = (a.getAttribute("href") || "").toLowerCase();
      var txt = (a.textContent || "").trim().toLowerCase();
      if (hrefFragment && href.indexOf(hrefFragment) !== -1) return a;
      for (var k = 0; k < textMatches.length; k++) {
        if (txt === textMatches[k]) return a;
      }
    }
    return null;
  }

  var STEPS = [
    {
      title: "Welcome to ProLine Reception",
      body: "Your 24/7 AI receptionist is live! Let's take a quick 30-second tour of the 4 tabs you'll use most so you feel right at home.",
      target: null
    },
    {
      title: "1. Calendars — Bookings & Hours",
      body: "Every appointment your AI receptionist books lands right here. You can also open Calendar Settings inside this tab anytime to change your business hours or block off days.",
      target: function () {
        return findSidebarItem(["sb_calendars"], "/calendars", ["calendars", "calendar"]);
      }
    },
    {
      title: "2. Contacts — AI Call Summaries",
      body: "Every caller is saved here automatically. Click any caller's name and open the Notes tab on the right to read a plain-English summary of their call.",
      target: function () {
        return findSidebarItem(["sb_contacts"], "/contacts", ["contacts"]);
      }
    },
    {
      title: "3. Opportunities — Your Lead Board",
      body: "See booked appointments alongside callers who had a question or need a quick callback, all organized in one simple board.",
      target: function () {
        return findSidebarItem(["sb_opportunities"], "/opportunities", ["opportunities"]);
      }
    },
    {
      title: "4. Conversations — Messages & Replies",
      body: "Your unified inbox for customer texts and emails. Check past messages or send a quick follow-up without leaving your dashboard.",
      target: function () {
        return findSidebarItem(["sb_conversations"], "/conversations", ["conversations"]);
      }
    },
    {
      title: "You're All Set!",
      body: "You can replay this walkthrough or manage your billing and subscription anytime using the buttons in the bottom-right corner, or click 'Start Here' in your left menu for step-by-step guides.",
      target: null
    }
  ];

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      "#" + DOCK_ID + " {",
      "  position: fixed; bottom: 18px; right: 80px; z-index: 99990;",
      "  display: inline-flex; align-items: center; gap: 10px;",
      "  font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;",
      "}",
      "#" + LAUNCHER_ID + ", #" + BILLING_ID + " {",
      "  display: inline-flex; align-items: center; gap: 7px;",
      "  background: linear-gradient(135deg, #0f172a, #1e293b);",
      "  color: #f8fafc; border: 1px solid rgba(56, 189, 248, 0.45);",
      "  border-radius: 999px; padding: 9px 15px; font-size: 13px; font-weight: 600;",
      "  font-family: inherit; text-decoration: none;",
      "  cursor: pointer; box-shadow: 0 8px 24px rgba(2, 6, 23, 0.35);",
      "  transition: transform 0.15s ease, border-color 0.15s ease;",
      "}",
      "#" + BILLING_ID + " { border-color: rgba(34, 197, 94, 0.45); }",
      "#" + LAUNCHER_ID + ":hover { transform: translateY(-1px); border-color: #38bdf8; }",
      "#" + BILLING_ID + ":hover { transform: translateY(-1px); border-color: #22c55e; color: #ffffff; }",
      "#" + LAUNCHER_ID + " .pl-dot, #" + BILLING_ID + " .pl-dot {",
      "  width: 18px; height: 18px; border-radius: 999px; background: #38bdf8; color: #07101e;",
      "  display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 12px;",
      "}",
      "#" + BILLING_ID + " .pl-dot { background: #22c55e; }",
      "#" + ROOT_ID + " {",
      "  position: fixed; inset: 0; z-index: 99999;",
      "  font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;",
      "}",
      ".pl-backdrop {",
      "  position: fixed; inset: 0; background: rgba(5, 9, 20, 0.62);",
      "}",
      ".pl-spotlight {",
      "  position: fixed; border-radius: 10px;",
      "  box-shadow: 0 0 0 3px #38bdf8, 0 0 0 9999px rgba(5, 9, 20, 0.62);",
      "  pointer-events: none; transition: all 0.22s ease;",
      "}",
      ".pl-card {",
      "  position: fixed; width: min(370px, calc(100vw - 32px));",
      "  background: #0b1220; color: #f8fafc;",
      "  border: 1px solid rgba(56, 189, 248, 0.38);",
      "  border-radius: 16px; padding: 20px 22px;",
      "  box-shadow: 0 20px 50px rgba(2, 6, 23, 0.65);",
      "  z-index: 100000;",
      "}",
      ".pl-card-top {",
      "  display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;",
      "}",
      ".pl-step-badge {",
      "  font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase;",
      "  color: #38bdf8; background: rgba(56, 189, 248, 0.14);",
      "  border: 1px solid rgba(56, 189, 248, 0.28); border-radius: 999px; padding: 3px 10px;",
      "}",
      ".pl-close {",
      "  background: transparent; border: none; color: #94a3b8; font-size: 20px;",
      "  line-height: 1; cursor: pointer; padding: 2px 6px;",
      "}",
      ".pl-close:hover { color: #ffffff; }",
      ".pl-card h3 { font-size: 17px; font-weight: 700; margin: 0 0 8px; color: #f8fafc; }",
      ".pl-card p { font-size: 14px; line-height: 1.55; color: #cbd5e1; margin: 0 0 18px; }",
      ".pl-actions {",
      "  display: flex; align-items: center; justify-content: space-between; gap: 10px;",
      "}",
      ".pl-btn-group { display: flex; gap: 8px; }",
      ".pl-btn {",
      "  border-radius: 10px; font-size: 13px; font-weight: 600; padding: 8px 14px;",
      "  cursor: pointer; border: 1px solid transparent; transition: opacity 0.15s ease;",
      "}",
      ".pl-btn-ghost { background: transparent; color: #94a3b8; padding-left: 4px; }",
      ".pl-btn-ghost:hover { color: #f8fafc; }",
      ".pl-btn-sec { background: rgba(255,255,255,0.08); color: #f8fafc; border-color: rgba(255,255,255,0.14); }",
      ".pl-btn-sec:hover { background: rgba(255,255,255,0.14); }",
      ".pl-btn-pri { background: linear-gradient(135deg, #38bdf8, #2563eb); color: #ffffff; }",
      ".pl-btn-pri:hover { opacity: 0.92; }"
    ].join("\n");

    var el = document.createElement("style");
    el.id = STYLE_ID;
    el.textContent = css;
    document.head.appendChild(el);
  }

  var currentIndex = 0;
  var activeSteps = [];

  function closeTour(markDone) {
    var existing = document.getElementById(ROOT_ID);
    if (existing) existing.remove();
    if (markDone) {
      try { localStorage.setItem(storageKey(), "1"); } catch (_) {}
    }
  }

  function renderStep() {
    var root = document.getElementById(ROOT_ID);
    if (!root) {
      root = document.createElement("div");
      root.id = ROOT_ID;
      document.body.appendChild(root);
    }
    root.innerHTML = "";

    var step = activeSteps[currentIndex];
    if (!step) {
      closeTour(true);
      return;
    }

    var targetEl = typeof step.target === "function" ? step.target() : null;
    var rect = null;
    if (targetEl && targetEl.getBoundingClientRect) {
      try { targetEl.scrollIntoView({ block: "nearest", behavior: "instant" }); } catch (_) {}
      var r = targetEl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) rect = r;
    }

    if (rect) {
      var spot = document.createElement("div");
      spot.className = "pl-spotlight";
      spot.style.top = Math.max(4, rect.top - 4) + "px";
      spot.style.left = Math.max(4, rect.left - 4) + "px";
      spot.style.width = (rect.width + 8) + "px";
      spot.style.height = (rect.height + 8) + "px";
      root.appendChild(spot);
    } else {
      var bg = document.createElement("div");
      bg.className = "pl-backdrop";
      root.appendChild(bg);
    }

    var card = document.createElement("div");
    card.className = "pl-card";

    var isLast = currentIndex === activeSteps.length - 1;
    card.innerHTML =
      '<div class="pl-card-top">' +
        '<span class="pl-step-badge">Step ' + (currentIndex + 1) + ' of ' + activeSteps.length + '</span>' +
        '<button type="button" class="pl-close" aria-label="Close tour">&times;</button>' +
      '</div>' +
      '<h3>' + step.title + '</h3>' +
      '<p>' + step.body + '</p>' +
      '<div class="pl-actions">' +
        '<button type="button" class="pl-btn pl-btn-ghost" data-act="skip">Skip tour</button>' +
        '<div class="pl-btn-group">' +
          (currentIndex > 0 ? '<button type="button" class="pl-btn pl-btn-sec" data-act="back">Back</button>' : '') +
          '<button type="button" class="pl-btn pl-btn-pri" data-act="next">' + (isLast ? 'Finish' : 'Next') + '</button>' +
        '</div>' +
      '</div>';

    root.appendChild(card);

    // Position the card next to the highlighted sidebar item, or centered
    if (rect) {
      var cardRect = card.getBoundingClientRect();
      var leftPos = rect.right + 18;
      if (leftPos + cardRect.width > window.innerWidth - 16) {
        leftPos = Math.max(16, (window.innerWidth - cardRect.width) / 2);
      }
      var topPos = Math.max(16, Math.min(rect.top - 10, window.innerHeight - cardRect.height - 16));
      card.style.left = leftPos + "px";
      card.style.top = topPos + "px";
    } else {
      card.style.left = "50%";
      card.style.top = "50%";
      card.style.transform = "translate(-50%, -50%)";
    }

    card.querySelector(".pl-close").addEventListener("click", function () { closeTour(true); });
    card.querySelector("[data-act='skip']").addEventListener("click", function () { closeTour(true); });
    var backBtn = card.querySelector("[data-act='back']");
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        if (currentIndex > 0) {
          currentIndex -= 1;
          renderStep();
        }
      });
    }
    card.querySelector("[data-act='next']").addEventListener("click", function () {
      if (isLast) {
        closeTour(true);
      } else {
        currentIndex += 1;
        renderStep();
      }
    });
  }

  function startTour() {
    injectStyles();
    activeSteps = STEPS.filter(function (s) {
      if (!s.target) return true;
      return Boolean(s.target());
    });
    if (activeSteps.length < 2) activeSteps = [STEPS[0], STEPS[STEPS.length - 1]];
    currentIndex = 0;
    renderStep();
  }

  function ensureLauncher() {
    if (!isSubAccountPage()) {
      var existingDock = document.getElementById(DOCK_ID);
      if (existingDock) existingDock.remove();
      var existingBtn = document.getElementById(LAUNCHER_ID);
      if (existingBtn) existingBtn.remove();
      closeTour(false);
      return;
    }
    injectStyles();
    if (!document.getElementById(DOCK_ID)) {
      var dock = document.createElement("div");
      dock.id = DOCK_ID;

      var billingLink = document.createElement("a");
      billingLink.id = BILLING_ID;
      billingLink.href = BILLING_URL;
      billingLink.target = "_blank";
      billingLink.rel = "noopener noreferrer";
      billingLink.title = "Update card, view invoices, or cancel subscription";
      billingLink.innerHTML = '<span class="pl-dot">$</span><span>Manage Billing</span>';

      var btn = document.createElement("button");
      btn.id = LAUNCHER_ID;
      btn.type = "button";
      btn.innerHTML = '<span class="pl-dot">?</span><span>CRM Tour</span>';
      btn.addEventListener("click", startTour);

      dock.appendChild(billingLink);
      dock.appendChild(btn);
      document.body.appendChild(dock);
    }
  }

  var autoTriggered = false;

  function checkAndAutoStart() {
    ensureLauncher();
    if (!isSubAccountPage() || autoTriggered) return;
    var done = false;
    try { done = localStorage.getItem(storageKey()) === "1"; } catch (_) {}
    if (done) {
      autoTriggered = true;
      return;
    }
    // Wait until at least Calendars or Contacts sidebar link is rendered
    var ready = Boolean(
      findSidebarItem(["sb_calendars"], "/calendars", ["calendars", "calendar"]) ||
      findSidebarItem(["sb_contacts"], "/contacts", ["contacts"])
    );
    if (ready) {
      autoTriggered = true;
      setTimeout(startTour, 600);
    }
  }

  // Expose manual trigger for testing in console if needed
  window.ProLineStartTour = startTour;

  // Poll gently for GHL's SPA route & sidebar mount
  setInterval(checkAndAutoStart, 1000);
  setTimeout(checkAndAutoStart, 800);
})();
