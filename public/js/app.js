// ============================================================================
// Backend Ledger — Hash Router, State & Screen Renderers
// ============================================================================

import {
  api,
  clearSession,
  fetchActivity,
  formatINR,
  getToken,
  getUser,
  recordSessionActivity,
  setSession,
  shortId,
} from "./api.js";
import {
  createEmptyWalletIcon,
  createHelperCharacter,
  createLoginCharacter,
  createNavIcon,
  createSendArenaSVG,
  createStatusIcon,
} from "./characters.js";
import {
  blink,
  cardDrop,
  coinTransfer,
  countUp,
  coverEyes,
  enterScreen,
  failure,
  idleBreath,
  killActiveMotion,
  shrugAndShake,
  success,
  uncoverEyes,
  waveBye,
} from "./motion.js";

const appEl = document.getElementById("app");
const navShell = document.getElementById("nav-shell");
const navAvatar = document.getElementById("nav-avatar");
const logoutBtn = document.getElementById("logout-btn");
const srLive = document.getElementById("sr-live");

function announce(text) {
  srLive.textContent = "";
  requestAnimationFrame(() => {
    srLive.textContent = text;
  });
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v !== false && v !== null && v !== undefined) {
      node.setAttribute(k, String(v));
    }
  }
  for (const child of children) {
    if (typeof child === "string") node.appendChild(document.createTextNode(child));
    else if (child) node.appendChild(child);
  }
  return node;
}

function makeStatusChip(status) {
  const s = (status || "PENDING").toUpperCase();
  const cls =
    s === "COMPLETED" || s === "ACTIVE"
      ? "chip--completed"
      : s === "PENDING" || s === "FROZEN"
      ? "chip--pending"
      : "chip--failed";

  return el("span", { class: `chip ${cls}` }, [
    createStatusIcon(s),
    el("span", { text: s }),
  ]);
}

function makeSpeechBubble(message, tone = "warn") {
  const ns = "http://www.w3.org/2000/svg";
  const arrow = document.createElementNS(ns, "svg");
  arrow.setAttribute("viewBox", "0 0 24 20");
  arrow.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "M 20,16 Q 10,14 6,4 M 3,8 L 6,3 L 10,7");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "2");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  arrow.appendChild(path);

  return el("div", {
    class: `handwritten-callout ${tone === "ok" ? "handwritten-callout--ok" : ""}`,
    role: "status",
  }, [arrow, el("span", { text: message })]);
}

function makeHeading(blueWord, lightRest = "") {
  const ns = "http://www.w3.org/2000/svg";
  const swoosh = document.createElementNS(ns, "svg");
  swoosh.setAttribute("class", "heading-swoosh");
  swoosh.setAttribute("viewBox", "0 0 120 10");
  swoosh.setAttribute("preserveAspectRatio", "none");
  swoosh.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "M 2,7 Q 58,1 118,6");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "#f26b1d");
  path.setAttribute("stroke-width", "2.6");
  path.setAttribute("stroke-linecap", "round");
  swoosh.appendChild(path);

  const children = [
    el("span", { class: "heading-underline-wrap" }, [blueWord, swoosh]),
  ];
  if (lightRest) {
    children.push(" ", el("span", { class: "heading-light", text: lightRest }));
  }
  return el("h1", {}, children);
}

// ============================================================================
// Navigation Setup
// ============================================================================

function initNavIcons() {
  document.querySelectorAll(".nav-icon[data-icon]").forEach((span) => {
    span.innerHTML = "";
    span.appendChild(createNavIcon(span.getAttribute("data-icon")));
  });
}

function updateNav(route) {
  const user = getUser();
  const authed = Boolean(getToken() && user);
  navShell.hidden = !authed;

  if (authed && user) {
    const initial = (user.name || user.email || "?").trim().charAt(0).toUpperCase();
    navAvatar.textContent = initial || "?";
  }

  document.querySelectorAll(".nav-pill[data-route]").forEach((link) => {
    const active = link.getAttribute("data-route") === route;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

logoutBtn.addEventListener("click", async () => {
  logoutBtn.disabled = true;
  try {
    await api("/api/auth/logout", { method: "POST" });
  } catch {
    // Even if token already expired, proceed with local logout
  }

  killActiveMotion();
  navShell.hidden = true;

  enterScreen("orange", () => {
    appEl.innerHTML = "";
    const stage = el("section", { class: "bye-stage" }, [
      createHelperCharacter("orange"),
      el("h1", { text: "See you soon!" }),
      el("p", { class: "muted-note", text: "Logging you out safely..." }),
    ]);
    appEl.appendChild(stage);
  });

  clearSession();
  setTimeout(async () => {
    await waveBye();
    window.location.hash = "#/login";
    logoutBtn.disabled = false;
  }, 260);
});

// ============================================================================
// Screen 1: Login & Register (Yellow Ground)
// ============================================================================

function renderAuthScreen(mode) {
  const isRegister = mode === "register";

  const stage = el("div", { class: "auth-stage" }, [createLoginCharacter()]);
  const bubbleSlot = el("div", { id: "auth-bubble-slot" });

  const nameInput = isRegister
    ? el("input", {
        id: "auth-name",
        class: "input",
        type: "text",
        autocomplete: "name",
        required: true,
        placeholder: "e.g. Your name",
      })
    : null;

  const emailInput = el("input", {
    id: "auth-email",
    class: "input",
    type: "email",
    autocomplete: "email",
    required: true,
    placeholder: "you@example.com",
  });

  const passInput = el("input", {
    id: "auth-password",
    class: "input",
    type: "password",
    autocomplete: isRegister ? "new-password" : "current-password",
    required: true,
    minlength: isRegister ? "6" : undefined,
    placeholder: "••••••••",
  });

  passInput.addEventListener("focus", coverEyes);
  passInput.addEventListener("blur", uncoverEyes);

  const submitBtn = el("button", {
    type: "submit",
    class: "btn btn--primary",
    text: isRegister ? "Create my account" : "Open my ledger",
  });

  const card = el("div", { class: "card" }, [
    el("div", { class: "auth-header" }, [
      isRegister ? makeHeading("Join", "the Ledger") : makeHeading("Welcome", "back"),
      el("p", {
        class: "muted-note",
        text: isRegister
          ? "Spin up your cartoon wallet in seconds."
          : "Sign in to check your coins and send rupees.",
      }),
    ]),
    el(
      "form",
      {
        class: "form-stack",
        onSubmit: async (e) => {
          e.preventDefault();
          bubbleSlot.innerHTML = "";
          submitBtn.disabled = true;
          const origLabel = submitBtn.textContent;
          submitBtn.textContent = isRegister ? "Creating account..." : "Signing in...";

          try {
            const payload = isRegister
              ? {
                  name: nameInput.value.trim(),
                  email: emailInput.value.trim(),
                  password: passInput.value,
                }
              : {
                  email: emailInput.value.trim(),
                  password: passInput.value,
                };

            const res = await api(
              isRegister ? "/api/auth/register" : "/api/auth/login",
              { method: "POST", body: payload, isAuthRoute: true }
            );

            setSession(res.user, res.token);
            announce("Signed in successfully.");
            window.location.hash = "#/home";
          } catch (err) {
            bubbleSlot.innerHTML = "";
            bubbleSlot.appendChild(makeSpeechBubble(err.message, "warn"));
            announce(err.message);
            if (err.status === 401) {
              shrugAndShake(card);
            }
          } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = origLabel;
          }
        },
      },
      [
        isRegister
          ? el("div", { class: "field" }, [
              el("label", { for: "auth-name", text: "Full name" }),
              nameInput,
            ])
          : null,
        el("div", { class: "field" }, [
          el("label", { for: "auth-email", text: "Email address" }),
          emailInput,
        ]),
        el("div", { class: "field" }, [
          el("label", { for: "auth-password", text: "Password" }),
          passInput,
        ]),
        submitBtn,
      ]
    ),
    bubbleSlot,
    el("p", { class: "auth-switch" }, [
      isRegister ? "Already have an account? " : "New around here? ",
      el("a", {
        href: isRegister ? "#/login" : "#/register",
        text: isRegister ? "Sign in" : "Create one",
      }),
    ]),
  ]);

  const grid = el("section", { class: "auth-grid" }, [
    stage,
    el("div", { class: "auth-card-wrap" }, [card]),
  ]);

  appEl.innerHTML = "";
  appEl.appendChild(grid);

  idleBreath();
  blink();
}

// ============================================================================
// Screen 2: Home (White Ground)
// ============================================================================

function openDeleteAccountModal(account, balance, onCompleted) {
  const errSlot = el("div");
  const confirmInput = el("input", {
    id: "del-confirm-text",
    class: "input mono",
    type: "text",
    required: true,
    autocomplete: "off",
    placeholder: "DELETE",
  });
  const passInput = el("input", {
    id: "del-password",
    class: "input",
    type: "password",
    required: true,
    autocomplete: "current-password",
    placeholder: "Enter your password",
  });

  const submitBtn = el("button", {
    type: "submit",
    class: "btn btn--danger",
    text: "Verify & Delete",
  });

  const closeModal = () => {
    backdrop.remove();
  };

  const cancelBtn = el("button", {
    type: "button",
    class: "btn btn--secondary",
    text: "Cancel",
    onClick: closeModal,
  });

  const modalCard = el("div", { class: "modal-card" }, [
    el("h2", { text: `Delete wallet #${shortId(account._id)}?` }),
    el("p", {
      class: "muted-note",
      style: "margin:0.5rem 0 1rem;",
      text: `Current balance: ${formatINR(balance)}. Accounts with ₹0.00 and no history are permanently deleted; accounts with ledger history are marked CLOSED.`,
    }),
    el(
      "form",
      {
        class: "form-stack",
        onSubmit: async (e) => {
          e.preventDefault();
          errSlot.innerHTML = "";

          if (confirmInput.value.trim().toUpperCase() !== "DELETE") {
            errSlot.appendChild(makeSpeechBubble("Type DELETE to confirm.", "warn"));
            return;
          }

          submitBtn.disabled = true;
          submitBtn.textContent = "Verifying...";

          try {
            const res = await api(`/api/accounts/${account._id}`, {
              method: "DELETE",
              body: { password: passInput.value },
              isAuthRoute: true,
            });
            closeModal();
            onCompleted(res);
          } catch (err) {
            errSlot.appendChild(makeSpeechBubble(err.message, "warn"));
          } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "Verify & Delete";
          }
        },
      },
      [
        el("div", { class: "field" }, [
          el("label", { for: "del-confirm-text", text: "Type DELETE to confirm" }),
          confirmInput,
        ]),
        el("div", { class: "field" }, [
          el("label", { for: "del-password", text: "Verify your password" }),
          passInput,
        ]),
        errSlot,
        el("div", { class: "modal-actions" }, [cancelBtn, submitBtn]),
      ]
    ),
  ]);

  const backdrop = el(
    "div",
    {
      class: "modal-backdrop",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Verify account deletion",
      onClick: (e) => {
        if (e.target === backdrop) closeModal();
      },
    },
    [modalCard]
  );

  document.body.appendChild(backdrop);
  confirmInput.focus();
}

function buildWalletCard(account, balance) {
  let currentBalance = Number(balance) || 0;
  const balEl = el("div", {
    class: "money wallet-balance",
    text: formatINR(0),
  });

  const copyBtn = el("button", {
    type: "button",
    class: "btn btn--sm btn--secondary",
    text: "Copy ID",
    onClick: async () => {
      try {
        await navigator.clipboard.writeText(account._id);
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy ID";
        }, 1400);
      } catch {
        copyBtn.textContent = shortId(account._id);
      }
    },
  });

  const children = [
    el("div", { class: "wallet-top" }, [
      el("div", { class: "wallet-id-group" }, [
        el("span", { text: "WALLET" }),
        el("span", { class: "wallet-id-badge", text: `#${shortId(account._id)}` }),
      ]),
      makeStatusChip(account.status),
    ]),
    balEl,
  ];

  if (currentBalance === 0) {
    children.push(
      el("div", { class: "wallet-empty" }, [
        createEmptyWalletIcon(),
        el("p", {
          text: "No coins yet — funds arrive from the bank's system account.",
        }),
      ])
    );
  }

  const footerActions = [copyBtn];
  let card;

  if (account.status === "ACTIVE") {
    const demoBtn = el("button", {
      type: "button",
      class: "btn btn--sm btn--primary",
      text: "+ ₹5,000",
      title: "Add ₹5,000 demo funds from system account",
      onClick: async () => {
        demoBtn.disabled = true;
        demoBtn.textContent = "Adding...";
        try {
          const res = await api("/api/transaction/demo-funds", {
            method: "POST",
            body: {
              toAccount: account._id,
              idempotencyKey: crypto.randomUUID(),
            },
          });
          const balRes = await api(`/api/accounts/balance/${account._id}`);
          currentBalance = Number(balRes.balance) || currentBalance + 5000;
          const emptyBox = card.querySelector(".wallet-empty");
          if (emptyBox) emptyBox.remove();
          card.classList.add("is-glow-ok");
          setTimeout(() => card.classList.remove("is-glow-ok"), 1200);
          countUp(balEl, currentBalance);
          recordSessionActivity({
            type: "CREDIT",
            amount: res.amount || 5000,
            fromAccount: res.transaction?.fromAccount || "SYSTEM",
            toAccount: account._id,
            status: "COMPLETED",
          });
          announce(`Added ₹5,000.00 to wallet ${shortId(account._id)}.`);
        } catch (err) {
          announce(err.message);
        } finally {
          demoBtn.disabled = false;
          demoBtn.textContent = "+ ₹5,000";
        }
      },
    });
    footerActions.unshift(demoBtn);
  }

  if (account.status !== "CLOSED") {
    const deleteBtn = el("button", {
      type: "button",
      class: "btn btn--sm btn--ghost-bad",
      text: "Delete",
      onClick: () => {
        openDeleteAccountModal(account, currentBalance, (res) => {
          announce(res.message);
          if (res.action === "deleted") {
            card.remove();
          } else if (res.action === "closed") {
            const oldChip = card.querySelector(".chip");
            if (oldChip) oldChip.replaceWith(makeStatusChip("CLOSED"));
            deleteBtn.remove();
          }
        });
      },
    });
    footerActions.push(deleteBtn);
  }

  children.push(
    el("div", { class: "wallet-footer" }, [
      el("span", {
        class: "muted-note mono",
        text: `Currency: ${account.currency || "INR"}`,
      }),
      el("div", { class: "wallet-actions" }, footerActions),
    ])
  );

  card = el("article", { class: "wallet-card" }, children);
  return { card, balEl };
}

async function renderHomeScreen() {
  const user = getUser();
  const walletsGrid = el("div", { class: "wallets-grid" });
  const statusSlot = el("div");

  const openBtn = el("button", {
    type: "button",
    class: "btn btn--primary",
    text: "Open a new account",
    onClick: async () => {
      openBtn.disabled = true;
      openBtn.textContent = "Opening wallet...";
      statusSlot.innerHTML = "";
      try {
        const res = await api("/api/accounts", { method: "POST" });
        const acc = res.account;
        const emptyNotice = walletsGrid.querySelector(".empty-accounts-card");
        if (emptyNotice) emptyNotice.remove();

        const { card, balEl } = buildWalletCard(acc, 0);
        walletsGrid.prepend(card);
        cardDrop(card);
        countUp(balEl, 0);
        announce(`New account ${shortId(acc._id)} opened.`);
      } catch (err) {
        statusSlot.appendChild(makeSpeechBubble(err.message, "warn"));
      } finally {
        openBtn.disabled = false;
        openBtn.textContent = "Open a new account";
      }
    },
  });

  const hero = el("section", { class: "home-hero" }, [
    el("div", {}, [
      makeHeading("Hi,", user?.name || "friend"),
      el("p", {
        class: "muted-note",
        text: "Your cartoon wallets, synced live with the ledger.",
      }),
      el("div", { class: "home-hero-actions" }, [
        openBtn,
        el("a", {
          href: "#/send",
          class: "btn btn--secondary",
          text: "Send rupees",
        }),
      ]),
      statusSlot,
    ]),
    el("div", { class: "home-character-box" }, [createHelperCharacter("white")]),
  ]);

  walletsGrid.appendChild(
    el("div", { class: "card", text: "Loading your wallets..." })
  );

  appEl.innerHTML = "";
  appEl.appendChild(hero);
  appEl.appendChild(walletsGrid);

  idleBreath();
  blink();

  try {
    const data = await api("/api/accounts");
    const accounts = data.accounts || [];
    walletsGrid.innerHTML = "";

    if (!accounts.length) {
      walletsGrid.appendChild(
        el("div", { class: "card empty-accounts-card" }, [
          el("h3", { text: "No wallets yet" }),
          el("p", {
            text: "Hit 'Open a new account' above to get your first INR wallet.",
          }),
        ])
      );
      return;
    }

    const balances = await Promise.all(
      accounts.map((acc) =>
        api(`/api/accounts/balance/${acc._id}`)
          .then((r) => Number(r.balance) || 0)
          .catch(() => 0)
      )
    );

    accounts.forEach((acc, idx) => {
      const bal = balances[idx];
      const { card, balEl } = buildWalletCard(acc, bal);
      walletsGrid.appendChild(card);
      countUp(balEl, bal);
    });
  } catch (err) {
    walletsGrid.innerHTML = "";
    walletsGrid.appendChild(makeSpeechBubble(err.message, "warn"));
  }
}

// ============================================================================
// Screen 3: Send (Pink Ground)
// ============================================================================

async function renderSendScreen() {
  let idempotencyKey = crypto.randomUUID();
  let myAccounts = [];
  let myBalances = {};

  const arenaSVG = createSendArenaSVG();
  const arenaStatus = el("div", {
    style: "display:flex;align-items:center;justify-content:space-between;margin-top:0.75rem;",
  });
  const bubbleSlot = el("div");

  const fromSelect = el("select", { id: "send-from", class: "select", required: true });
  const fromBalHint = el("div", {
    class: "mono muted-note",
    style: "display:flex;justify-content:space-between;align-items:center;margin-top:0.2rem;",
  }, [
    el("span", { text: "Available balance:" }),
    el("strong", { id: "send-from-balance", class: "money", text: formatINR(0) }),
  ]);
  const toInput = el("input", {
    id: "send-to",
    class: "input",
    type: "text",
    required: true,
    placeholder: "Paste recipient account ID or pick below",
  });
  const quickToWrap = el("div", { class: "quick-accounts" });

  const amountInput = el("input", {
    id: "send-amount",
    class: "input input--big-money",
    type: "number",
    min: "1",
    step: "0.01",
    required: true,
    placeholder: "0",
  });

  const bigPreview = el("div", {
    class: "money rupee-preview-amount",
    text: formatINR(0),
  });

  const submitBtn = el("button", {
    type: "submit",
    class: "btn btn--primary",
    text: "Send rupees",
  });

  const retryBtn = el("button", {
    type: "button",
    class: "btn btn--warn",
    text: "Retry transfer",
    hidden: true,
  });

  function resetIdempotencyOnEdit() {
    idempotencyKey = crypto.randomUUID();
    retryBtn.hidden = true;
  }

  function updateFromBalanceHint(animate = false) {
    const selectedId = fromSelect.value;
    const bal = myBalances[selectedId] ?? 0;
    const balNode = fromBalHint.querySelector("#send-from-balance");
    if (!balNode) return;
    if (animate) countUp(balNode, bal);
    else balNode.textContent = formatINR(bal);
  }

  function renderQuickChips() {
    quickToWrap.innerHTML = "";
    myAccounts
      .filter((acc) => acc._id !== fromSelect.value)
      .forEach((acc) => {
        quickToWrap.appendChild(
          el("button", {
            type: "button",
            class: "quick-chip",
            text: `My #${shortId(acc._id)}`,
            onClick: () => {
              toInput.value = acc._id;
              resetIdempotencyOnEdit();
            },
          })
        );
      });
  }

  fromSelect.addEventListener("change", () => {
    resetIdempotencyOnEdit();
    updateFromBalanceHint(false);
    renderQuickChips();
  });
  toInput.addEventListener("input", resetIdempotencyOnEdit);
  amountInput.addEventListener("input", () => {
    resetIdempotencyOnEdit();
    bigPreview.textContent = formatINR(Number(amountInput.value) || 0);
  });

  async function loadAccountsIntoForm(preserveFromId = null, animateBalance = false) {
    const res = await api("/api/accounts");
    myAccounts = res.accounts || [];
    const balList = await Promise.all(
      myAccounts.map((a) =>
        api(`/api/accounts/balance/${a._id}`)
          .then((r) => Number(r.balance) || 0)
          .catch(() => 0)
      )
    );
    myBalances = {};
    fromSelect.innerHTML = "";
    quickToWrap.innerHTML = "";

    if (!myAccounts.length) {
      fromSelect.appendChild(
        el("option", { value: "", text: "No accounts available — open one on Home" })
      );
      submitBtn.disabled = true;
      updateFromBalanceHint(false);
      return;
    }

    submitBtn.disabled = false;
    myAccounts.forEach((acc, i) => {
      myBalances[acc._id] = balList[i];
      fromSelect.appendChild(
        el("option", {
          value: acc._id,
          text: `#${shortId(acc._id)} (${acc.status}) — ${formatINR(balList[i])}`,
        })
      );
    });

    if (preserveFromId && myBalances[preserveFromId] !== undefined) {
      fromSelect.value = preserveFromId;
    }
    renderQuickChips();
    updateFromBalanceHint(animateBalance);
  }

  async function executeTransfer() {
    const fromAccount = fromSelect.value;
    const toAccount = toInput.value.trim();
    const amount = Number(amountInput.value);

    if (!fromAccount || !toAccount) {
      bubbleSlot.innerHTML = "";
      bubbleSlot.appendChild(
        makeSpeechBubble("Pick a sender wallet and enter a recipient account ID.", "warn")
      );
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      bubbleSlot.innerHTML = "";
      bubbleSlot.appendChild(
        makeSpeechBubble("Enter an amount greater than ₹0.", "warn")
      );
      return;
    }

    submitBtn.disabled = true;
    retryBtn.hidden = true;
    submitBtn.textContent = "Sending...";
    bubbleSlot.innerHTML = "";

    arenaStatus.innerHTML = "";
    arenaStatus.appendChild(
      el("span", { class: "chip chip--pending" }, [
        createStatusIcon("PENDING"),
        el("span", { text: "PENDING" }),
        el("span", { class: "pending-dots", "aria-hidden": "true" }, [
          el("span", { class: "pending-dot" }),
          el("span", { class: "pending-dot" }),
          el("span", { class: "pending-dot" }),
        ]),
      ])
    );

    const flightTl = coinTransfer();

    try {
      const data = await api("/api/transaction", {
        method: "POST",
        body: { fromAccount, toAccount, amount, idempotencyKey },
      });

      if (flightTl) flightTl.kill();
      arenaStatus.innerHTML = "";

      const msg = (data && data.message) || "";
      const isDuplicateOrPending =
        msg.toLowerCase().includes("already processed") ||
        msg.toLowerCase().includes("still processing");

      if (isDuplicateOrPending) {
        // 200 already processed / still processing: no double animation
        const coin = document.querySelector("#flying-coin");
        if (coin) coin.setAttribute("opacity", "0");
        const friendly = msg.toLowerCase().includes("already processed")
          ? "This one already went through!"
          : msg;
        arenaStatus.appendChild(makeStatusChip("COMPLETED"));
        bubbleSlot.appendChild(makeSpeechBubble(friendly, "ok"));
        announce(friendly);
        if (msg.toLowerCase().includes("already processed")) {
          idempotencyKey = crypto.randomUUID();
        }
      } else {
        // 201 Created
        arenaStatus.appendChild(makeStatusChip("COMPLETED"));
        success();

        recordSessionActivity({
          id: data.transaction?._id,
          type: "DEBIT",
          amount,
          fromAccount,
          toAccount,
          status: "COMPLETED",
        });

        idempotencyKey = crypto.randomUUID();
        await loadAccountsIntoForm(fromAccount, true);

        const remainingBal = myBalances[fromAccount] ?? 0;
        bubbleSlot.appendChild(
          makeSpeechBubble(
            `Sent ✓ ${formatINR(amount)} · Remaining balance: ${formatINR(remainingBal)}`,
            "ok"
          )
        );
        announce(
          `Transfer of ${formatINR(amount)} completed. Remaining balance is ${formatINR(remainingBal)}.`
        );
      }
    } catch (err) {
      if (flightTl) flightTl.kill();
      arenaStatus.innerHTML = "";
      arenaStatus.appendChild(makeStatusChip("FAILED"));
      failure();
      bubbleSlot.appendChild(makeSpeechBubble(err.message, "warn"));
      announce(`Transfer failed: ${err.message}`);
      retryBtn.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send rupees";
    }
  }

  retryBtn.addEventListener("click", executeTransfer);

  const formCard = el("div", { class: "card" }, [
    makeHeading("Send", "money"),
    el("p", {
      class: "muted-note",
      text: "Pick a wallet, enter the amount, and watch the coin fly.",
    }),
    el(
      "form",
      {
        class: "form-stack",
        style: "margin-top:1.25rem;",
        onSubmit: (e) => {
          e.preventDefault();
          executeTransfer();
        },
      },
      [
        el("div", { class: "field" }, [
          el("label", { for: "send-from", text: "From wallet" }),
          fromSelect,
          fromBalHint,
        ]),
        el("div", { class: "field" }, [
          el("label", { for: "send-to", text: "To account ID" }),
          toInput,
          quickToWrap,
        ]),
        el("div", { class: "field" }, [
          el("label", { for: "send-amount", text: "Amount (INR)" }),
          amountInput,
        ]),
        el("div", { class: "rupee-preview" }, [
          el("span", { class: "muted-note", text: "You are sending" }),
          bigPreview,
        ]),
        el("div", { style: "display:flex;flex-wrap:wrap;gap:0.75rem;" }, [
          submitBtn,
          retryBtn,
        ]),
      ]
    ),
    bubbleSlot,
  ]);

  const stage = el("div", { class: "send-stage" }, [
    el("div", { class: "send-arena" }, [arenaSVG, arenaStatus]),
  ]);

  appEl.innerHTML = "";
  appEl.appendChild(el("section", { class: "send-layout" }, [formCard, stage]));

  idleBreath();
  blink();

  try {
    await loadAccountsIntoForm();
  } catch (err) {
    bubbleSlot.appendChild(makeSpeechBubble(err.message, "warn"));
  }
}

// ============================================================================
// Screen 4: Activity (Cyan Ground)
// ============================================================================

function buildBarcodeSVG(code) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const width = 220;
  const height = 40;
  const bars = [];
  let x = 2;
  bars.push({ x, w: 2 }); x += 4;
  bars.push({ x, w: 2 }); x += 5;

  const str = String(code || "LEDGER");
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    const seq = [(c % 3) + 1, ((c >> 2) % 2) + 1, ((c >> 4) % 3) + 1, ((c >> 1) % 2) + 1];
    seq.forEach((v, idx) => {
      if (x + v < width - 10) {
        if (idx % 2 === 0) bars.push({ x, w: v });
        x += v + 1.5;
      }
    });
  }
  bars.push({ x: width - 8, w: 2 });
  bars.push({ x: width - 4, w: 2 });

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("style", "width:100%;max-width:220px;height:40px;display:block;margin:0 auto;");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Transaction barcode");
  svg.innerHTML = bars
    .map((b) => `<rect x="${b.x}" y="0" width="${b.w}" height="${height}" fill="#111111" />`)
    .join("");
  return svg;
}

function openReceiptPrinterModal(item) {
  const istDate = new Date(item.createdAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const amountVal = Number(item.amount) || 0;
  const txRef = shortId(item.id || "TXN001");

  const ns = "http://www.w3.org/2000/svg";
  const checkSvg = document.createElementNS(ns, "svg");
  checkSvg.setAttribute("viewBox", "0 0 24 24");
  checkSvg.setAttribute("width", "24");
  checkSvg.setAttribute("height", "24");
  checkSvg.setAttribute("fill", "none");
  checkSvg.setAttribute("stroke", "currentColor");
  checkSvg.setAttribute("stroke-width", "2.5");
  checkSvg.setAttribute("stroke-linecap", "round");
  checkSvg.setAttribute("stroke-linejoin", "round");
  checkSvg.innerHTML = '<path d="M20 6L9 17l-5-5" />';

  const paper = el("article", { class: "receipt-paper animate-print" }, [
    el("div", { class: "receipt-tear-top", "aria-hidden": "true" }),
    el("div", { class: "receipt-paper-body" }, [
      el("div", { style: "text-align:center;margin-bottom:0.5rem;" }, [
        el("div", { class: "receipt-brand-header" }, [
          "Ledger",
          el("span", { class: "brand-dot", text: "." }),
        ]),
        el("div", { style: "font-size:10px;color:var(--text-3);", text: "GSTIN: 00XXXXX0000X0XX" }),
      ]),
      el("div", { class: "receipt-divider" }),
      el("div", { class: "receipt-kv" }, [
        el("span", { style: "color:var(--text-3);", text: "DATE (IST)" }),
        el("span", { text: istDate }),
      ]),
      el("div", { class: "receipt-kv" }, [
        el("span", { style: "color:var(--text-3);", text: "ORDER ID" }),
        el("span", { style: "font-weight:500;", text: `#${txRef}` }),
      ]),
      el("div", { class: "receipt-kv" }, [
        el("span", { style: "color:var(--text-3);", text: "ROUTE" }),
        el("span", { text: `#${shortId(item.fromAccount)} → #${shortId(item.toAccount)}` }),
      ]),
      el("div", { class: "receipt-divider" }),
      el("div", { class: "receipt-kv" }, [
        el("span", { text: `Ledger ${item.type || "DEBIT"}` }),
        el("span", { text: formatINR(amountVal) }),
      ]),
      el("div", { class: "receipt-kv", style: "color:var(--text-3);" }, [
        el("span", { text: "Transfer Fee / Tax" }),
        el("span", { text: formatINR(0) }),
      ]),
      el("div", { class: "receipt-divider" }),
      el("div", { class: "receipt-total-row" }, [
        el("span", { text: "Total Paid" }),
        el("span", { text: formatINR(amountVal) }),
      ]),
      el("div", { class: "receipt-divider" }),
      el("div", { style: "text-align:center;padding-top:0.25rem;" }, [
        buildBarcodeSVG(item.id || txRef),
        el("div", { style: "font-size:10px;color:var(--text-3);letter-spacing:0.18em;margin-top:4px;", text: txRef }),
      ]),
    ]),
    el("div", { class: "receipt-tear-bottom", "aria-hidden": "true" }),
  ]);

  const closeModal = () => backdrop.remove();

  const reprintBtn = el("button", {
    type: "button",
    class: "btn btn--primary",
    style: "flex:1;",
    text: "Reprint receipt",
    onClick: () => {
      paper.classList.remove("animate-print");
      void paper.offsetWidth;
      paper.classList.add("animate-print");
    },
  });

  const closeBtn = el("button", {
    type: "button",
    class: "btn btn--secondary",
    text: "Close",
    onClick: closeModal,
  });

  const titleSwoosh = document.createElementNS(ns, "svg");
  titleSwoosh.setAttribute("class", "heading-swoosh");
  titleSwoosh.setAttribute("viewBox", "0 0 120 10");
  titleSwoosh.setAttribute("preserveAspectRatio", "none");
  titleSwoosh.setAttribute("aria-hidden", "true");
  titleSwoosh.innerHTML = '<path d="M 2,7 Q 58,1 118,6" fill="none" stroke="#f26b1d" stroke-width="2.6" stroke-linecap="round" />';

  const modalCard = el("div", { class: "printer-modal-card" }, [
    el("div", { class: "printer-status" }, [
      el("div", { class: "printer-check", "aria-hidden": "true" }, [checkSvg]),
      el("h2", {}, [
        el("span", { class: "heading-underline-wrap" }, ["Order", titleSwoosh]),
        " ",
        el("span", { class: "heading-light", text: "complete" }),
      ]),
      el("span", { class: "hand-note", text: "Verified double-entry receipt" }),
    ]),
    el("div", { class: "printer-slot", "aria-hidden": "true" }),
    el("div", { class: "receipt-chute" }, [paper]),
    el("div", { class: "printer-modal-actions" }, [reprintBtn, closeBtn]),
  ]);

  const backdrop = el(
    "div",
    {
      class: "modal-backdrop",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Thermal transaction receipt",
      onClick: (e) => {
        if (e.target === backdrop) closeModal();
      },
    },
    [modalCard]
  );

  document.body.appendChild(backdrop);
  closeBtn.focus();
}

async function renderActivityScreen() {
  const header = el("div", { class: "activity-header" }, [
    el("div", {}, [
      makeHeading("Receipt", "tape"),
      el("p", {
        class: "muted-note",
        text: "Note: This history covers transfers made during this browser session only.",
      }),
    ]),
    el("a", { href: "#/send", class: "btn btn--primary", text: "New transfer" }),
  ]);

  const tape = el("div", { class: "receipt-tape" }, [
    el("div", { class: "receipt-row", text: "Loading session receipts..." }),
  ]);

  appEl.innerHTML = "";
  appEl.appendChild(header);
  appEl.appendChild(tape);

  const items = await fetchActivity();
  tape.innerHTML = "";

  if (!items.length) {
    tape.appendChild(
      el("div", { class: "receipt-row" }, [
        el("div", { class: "receipt-meta" }, [
          el("strong", { text: "No receipts in this session yet" }),
          el("span", {
            class: "muted-note",
            text: "Send a transfer on the Send tab and it will print right here.",
          }),
        ]),
      ])
    );
    return;
  }

  items.forEach((item) => {
    const isCredit = (item.type || "").toUpperCase() === "CREDIT";
    const isCompleted = (item.status || "").toUpperCase() === "COMPLETED";
    const timeStr = new Date(item.createdAt).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const row = el(
      "div",
      {
        class: `receipt-row ${isCompleted ? "receipt-row--interactive" : ""}`,
        tabindex: isCompleted ? "0" : undefined,
        role: isCompleted ? "button" : undefined,
        title: isCompleted ? "Click to print thermal receipt" : undefined,
        onClick: isCompleted ? () => openReceiptPrinterModal(item) : undefined,
        onKeydown: isCompleted
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openReceiptPrinterModal(item);
              }
            }
          : undefined,
      },
      [
        el("span", {
          class: `receipt-tag ${isCredit ? "receipt-tag--credit" : ""}`,
          text: isCredit ? "CREDIT" : "DEBIT",
        }),
        el("div", { class: "receipt-meta" }, [
          el("span", {
            class: "receipt-ids",
            text: `#${shortId(item.fromAccount)} → #${shortId(item.toAccount)}`,
          }),
          el("span", {
            class: "receipt-time",
            text: isCompleted ? `${timeStr} · View receipt ↗` : timeStr,
          }),
        ]),
        el("span", {
          class: "money receipt-amount",
          text: formatINR(item.amount),
        }),
        makeStatusChip(item.status),
      ]
    );

    tape.appendChild(row);
  });
}

// ============================================================================
// Hash Router
// ============================================================================

const ROUTES = {
  login: { ground: "yellow", protected: false, render: () => renderAuthScreen("login") },
  register: { ground: "yellow", protected: false, render: () => renderAuthScreen("register") },
  home: { ground: "white", protected: true, render: renderHomeScreen },
  send: { ground: "pink", protected: true, render: renderSendScreen },
  activity: { ground: "cyan", protected: true, render: renderActivityScreen },
};

let currentRoute = null;

function resolveRoute() {
  const raw = (window.location.hash || "#/login").replace(/^#\/?/, "").split("?")[0];
  let name = ROUTES[raw] ? raw : "login";
  const authed = Boolean(getToken() && getUser());

  if (ROUTES[name].protected && !authed) {
    name = "login";
    if (window.location.hash !== "#/login") {
      window.location.hash = "#/login";
      return;
    }
  }

  if (!ROUTES[name].protected && authed) {
    name = "home";
    if (window.location.hash !== "#/home") {
      window.location.hash = "#/home";
      return;
    }
  }

  const cfg = ROUTES[name];
  killActiveMotion();
  updateNav(name);

  if (currentRoute === null) {
    enterScreen(cfg.ground, () => {
      cfg.render();
    });
  } else {
    enterScreen(cfg.ground, () => {
      cfg.render();
    });
  }
  currentRoute = name;
}

initNavIcons();
window.addEventListener("hashchange", resolveRoute);
window.addEventListener("DOMContentLoaded", resolveRoute);
resolveRoute();

