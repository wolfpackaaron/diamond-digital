(function () {
  const script =
    document.currentScript ||
    document.querySelector("script[data-name]") ||
    document.querySelector("script[src*='chat-widget']");

  const cfg = {
    name:     script?.dataset.name     || "Us",
    hours:    script?.dataset.hours    || "",
    services: script?.dataset.services || "",
    phone:    script?.dataset.phone    || "",
    address:  script?.dataset.address  || "",
    booking:  script?.dataset.booking  || "",
    color:    script?.dataset.color    || "#0a8aad",
    extra:    script?.dataset.extra    || "",
    greeting: script?.dataset.greeting || null,
    apiUrl:   script?.dataset.apiUrl   || "https://diamonddigitalco.com/.netlify/functions/chat",
  };

  const greeting =
    cfg.greeting ||
    `Hey! 👋 I'm the virtual assistant for ${cfg.name}. Ask me anything — hours, pricing, booking, you name it.`;

  // ── Styles ──────────────────────────────────────────────────────────────────
  const style = document.createElement("style");
  style.textContent = `
    #ddchat-btn {
      position: fixed; bottom: 24px; right: 24px; z-index: 99999;
      width: 56px; height: 56px; border-radius: 50%;
      background: ${cfg.color}; border: none; cursor: pointer;
      box-shadow: 0 4px 20px rgba(0,0,0,0.35);
      display: flex; align-items: center; justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    #ddchat-btn:hover { transform: scale(1.08); box-shadow: 0 6px 24px rgba(0,0,0,0.45); }
    #ddchat-btn svg { pointer-events: none; }

    #ddchat-window {
      position: fixed; bottom: 92px; right: 24px; z-index: 99998;
      width: 340px; max-width: calc(100vw - 32px);
      background: #0f0f0f; border: 1px solid #2a2a2a; border-radius: 16px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.6);
      display: flex; flex-direction: column; overflow: hidden;
      transform: scale(0.92) translateY(12px); opacity: 0;
      pointer-events: none;
      transition: transform 0.22s cubic-bezier(.34,1.56,.64,1), opacity 0.18s ease;
    }
    #ddchat-window.open {
      transform: scale(1) translateY(0); opacity: 1; pointer-events: all;
    }

    #ddchat-header {
      background: ${cfg.color}; padding: 14px 16px;
      display: flex; align-items: center; gap: 10px;
    }
    #ddchat-header .avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: rgba(255,255,255,0.2);
      display: flex; align-items: center; justify-content: center;
      font-size: 18px; flex-shrink: 0;
    }
    #ddchat-header .info { flex: 1; overflow: hidden; }
    #ddchat-header .info .biz-name {
      font-weight: 700; font-size: 0.95rem; color: #fff;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    #ddchat-header .info .status {
      font-size: 0.72rem; color: rgba(255,255,255,0.75); display: flex; align-items: center; gap: 4px;
    }
    #ddchat-header .status-dot {
      width: 7px; height: 7px; border-radius: 50%; background: #7dffb0; display: inline-block;
    }
    #ddchat-close {
      background: none; border: none; cursor: pointer; padding: 4px;
      color: rgba(255,255,255,0.8); font-size: 20px; line-height: 1;
    }
    #ddchat-close:hover { color: #fff; }

    #ddchat-messages {
      flex: 1; overflow-y: auto; padding: 16px 14px;
      display: flex; flex-direction: column; gap: 10px;
      min-height: 220px; max-height: 320px;
    }
    #ddchat-messages::-webkit-scrollbar { width: 4px; }
    #ddchat-messages::-webkit-scrollbar-track { background: transparent; }
    #ddchat-messages::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }

    .ddchat-msg {
      max-width: 82%; padding: 9px 13px; border-radius: 14px;
      font-size: 0.875rem; line-height: 1.5; word-break: break-word;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    .ddchat-msg.bot {
      background: #1e1e1e; color: #e8e8e8; border-bottom-left-radius: 4px; align-self: flex-start;
    }
    .ddchat-msg.user {
      background: ${cfg.color}; color: #fff; border-bottom-right-radius: 4px; align-self: flex-end;
    }

    .ddchat-typing {
      align-self: flex-start; background: #1e1e1e; border-radius: 14px;
      border-bottom-left-radius: 4px; padding: 10px 14px; display: flex; gap: 5px;
    }
    .ddchat-typing span {
      width: 7px; height: 7px; border-radius: 50%; background: #666;
      animation: ddpulse 1.2s infinite;
    }
    .ddchat-typing span:nth-child(2) { animation-delay: 0.2s; }
    .ddchat-typing span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes ddpulse {
      0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
      30% { opacity: 1; transform: translateY(-4px); }
    }

    #ddchat-form {
      display: flex; gap: 8px; padding: 12px 14px;
      border-top: 1px solid #1e1e1e; background: #0f0f0f;
    }
    #ddchat-input {
      flex: 1; background: #1a1a1a; border: 1px solid #2a2a2a; border-radius: 22px;
      padding: 9px 14px; color: #f0f0f0; font-size: 0.875rem; outline: none;
      font-family: inherit;
      transition: border-color 0.15s;
    }
    #ddchat-input:focus { border-color: ${cfg.color}; }
    #ddchat-input::placeholder { color: #555; }
    #ddchat-send {
      width: 38px; height: 38px; border-radius: 50%; flex-shrink: 0;
      background: ${cfg.color}; border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: opacity 0.15s;
    }
    #ddchat-send:hover { opacity: 0.85; }
    #ddchat-send:disabled { opacity: 0.4; cursor: default; }

    #ddchat-branding {
      text-align: center; padding: 6px 0 10px;
      font-size: 0.68rem; color: #444;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    #ddchat-branding a { color: #555; text-decoration: none; }
    #ddchat-branding a:hover { color: #888; }

    @media (max-width: 400px) {
      #ddchat-window { right: 12px; bottom: 86px; width: calc(100vw - 24px); }
      #ddchat-btn { right: 16px; bottom: 20px; }
    }
  `;
  document.head.appendChild(style);

  // ── HTML ─────────────────────────────────────────────────────────────────────
  const btn = document.createElement("button");
  btn.id = "ddchat-btn";
  btn.setAttribute("aria-label", "Open chat");
  btn.innerHTML = `
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
        fill="white" opacity="0.95"/>
    </svg>`;

  const win = document.createElement("div");
  win.id = "ddchat-window";
  win.setAttribute("role", "dialog");
  win.setAttribute("aria-label", `Chat with ${cfg.name}`);
  win.innerHTML = `
    <div id="ddchat-header">
      <div class="avatar">💬</div>
      <div class="info">
        <div class="biz-name">${cfg.name}</div>
        <div class="status"><span class="status-dot"></span> Online now</div>
      </div>
      <button id="ddchat-close" aria-label="Close chat">✕</button>
    </div>
    <div id="ddchat-messages"></div>
    <form id="ddchat-form">
      <input id="ddchat-input" type="text" placeholder="Ask anything..." autocomplete="off" maxlength="400"/>
      <button id="ddchat-send" type="submit" aria-label="Send">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
          <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"/>
        </svg>
      </button>
    </form>
    <div id="ddchat-branding">Powered by <a href="https://diamonddigitalco.com" target="_blank" rel="noopener">Diamond Digital Co</a></div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(win);

  // ── State ─────────────────────────────────────────────────────────────────────
  let isOpen = false;
  let loading = false;
  const history = [];

  const messagesEl = win.querySelector("#ddchat-messages");
  const input      = win.querySelector("#ddchat-input");
  const sendBtn    = win.querySelector("#ddchat-send");
  const form       = win.querySelector("#ddchat-form");
  const closeBtn   = win.querySelector("#ddchat-close");

  // ── Helpers ───────────────────────────────────────────────────────────────────
  function addMessage(text, role) {
    const el = document.createElement("div");
    el.className = `ddchat-msg ${role}`;
    el.textContent = text;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return el;
  }

  function showTyping() {
    const el = document.createElement("div");
    el.className = "ddchat-typing";
    el.innerHTML = "<span></span><span></span><span></span>";
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return el;
  }

  function openChat() {
    isOpen = true;
    win.classList.add("open");
    btn.innerHTML = `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M18 6L6 18M6 6l12 12" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`;
    input.focus();
    if (messagesEl.children.length === 0) {
      addMessage(greeting, "bot");
    }
  }

  function closeChat() {
    isOpen = false;
    win.classList.remove("open");
    btn.innerHTML = `
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
          fill="white" opacity="0.95"/>
      </svg>`;
  }

  async function sendMessage(text) {
    if (loading || !text.trim()) return;
    loading = true;
    sendBtn.disabled = true;

    addMessage(text, "user");
    history.push({ role: "user", content: text });

    const typing = showTyping();

    try {
      const res = await fetch(cfg.apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history,
          config: {
            name:     cfg.name,
            hours:    cfg.hours,
            services: cfg.services,
            phone:    cfg.phone,
            address:  cfg.address,
            booking:  cfg.booking,
            extra:    cfg.extra,
          },
        }),
      });

      const data = await res.json();
      const reply = data.reply || "I'm having trouble right now — please call us directly!";

      typing.remove();
      addMessage(reply, "bot");
      history.push({ role: "assistant", content: reply });
    } catch {
      typing.remove();
      addMessage("Something went wrong. Please try again or call us directly!", "bot");
    }

    loading = false;
    sendBtn.disabled = false;
    input.focus();
  }

  // ── Events ─────────────────────────────────────────────────────────────────────
  btn.addEventListener("click", () => (isOpen ? closeChat() : openChat()));
  closeBtn.addEventListener("click", closeChat);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    sendMessage(text);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) closeChat();
  });
})();
