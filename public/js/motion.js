// ============================================================================
// GSAP 3 Motion System — Clean Paper + Ink Sketch
// Calm, smooth "ink being drawn" motion (power2.out / power3.out)
// ============================================================================

import { formatINR } from "./api.js";

/* global gsap, MotionPathPlugin */
gsap.registerPlugin(MotionPathPlugin);

const activeTimelines = [];
let mm = null;

function track(tl) {
  activeTimelines.push(tl);
  return tl;
}

export function killActiveMotion() {
  while (activeTimelines.length) {
    const tl = activeTimelines.pop();
    if (tl && typeof tl.kill === "function") tl.kill();
  }
  if (mm) {
    mm.revert();
    mm = null;
  }
}

function isReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Prepare SVG strokes for staggered draw-in without requiring paid plugins
 */
function animateInkDraw(tl) {
  const strokes = Array.from(document.querySelectorAll(".ink-stroke"));
  const nonLabelStrokes = strokes.filter((el) => !el.closest(".ink-label"));
  const labels = Array.from(document.querySelectorAll(".ink-label"));
  const swooshes = Array.from(document.querySelectorAll(".heading-swoosh path"));

  nonLabelStrokes.forEach((el) => {
    if (typeof el.getTotalLength === "function") {
      const len = el.getTotalLength();
      if (len > 0) {
        el.style.strokeDasharray = `${len}`;
        el.style.strokeDashoffset = `${len}`;
      }
    }
  });

  if (nonLabelStrokes.length) {
    tl.to(
      nonLabelStrokes,
      {
        strokeDashoffset: 0,
        duration: 0.75,
        stagger: 0.035,
        ease: "power2.out",
      },
      0.08
    );
  }

  if (labels.length) {
    tl.fromTo(
      labels,
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.35, stagger: 0.08, ease: "power2.out" },
      0.75
    );
  }

  swooshes.forEach((el) => {
    if (typeof el.getTotalLength === "function") {
      const len = el.getTotalLength();
      el.style.strokeDasharray = `${len}`;
      el.style.strokeDashoffset = `${len}`;
    }
  });

  if (swooshes.length) {
    tl.to(
      swooshes,
      { strokeDashoffset: 0, duration: 0.45, ease: "power3.out" },
      0.35
    );
  }

  const cards = document.querySelectorAll(".card, .receipt-tape");
  if (cards.length) {
    tl.fromTo(
      cards,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" },
      0.25
    );
  }
}

/**
 * Screen transition: soft paper crossfade, then ink draw + card rise
 */
export function enterScreen(_groundName, onSwapDOM) {
  const veil = document.getElementById("ground-wipe");

  if (isReducedMotion()) {
    onSwapDOM();
    return;
  }

  const tl = track(gsap.timeline());
  tl.to(veil, { opacity: 1, duration: 0.14, ease: "power2.out" })
    .add(() => {
      onSwapDOM();
      const innerTl = track(gsap.timeline());
      animateInkDraw(innerTl);
    })
    .to(veil, { opacity: 0, duration: 0.22, ease: "power2.out" });

  return tl;
}

/**
 * Idle loops (max 3 per screen): glow blobs drift slowly, gentle breathing
 */
export function idleBreath() {
  mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const torso = document.querySelector("#torso");
    if (torso) {
      track(
        gsap.to(torso, {
          scaleY: 1.018,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        })
      );
    }

    const blobs = document.querySelectorAll(".glow-blob");
    if (blobs.length) {
      track(
        gsap.to(blobs, {
          x: (i) => (i % 2 === 0 ? 28 : -24),
          y: (i) => (i % 2 === 0 ? -18 : 22),
          duration: 24,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        })
      );
    }
  });
}

/**
 * Random eye blink (2-5s)
 */
export function blink() {
  if (isReducedMotion()) return;
  const eyes = document.querySelector("#eyes");
  if (!eyes) return;

  const tl = track(gsap.timeline({ repeat: -1, repeatDelay: gsap.utils.random(2.2, 5, 0.2) }));
  tl.to(eyes, { scaleY: 0.1, duration: 0.08, ease: "power2.out" })
    .to(eyes, { scaleY: 1, duration: 0.1, ease: "power2.out" });
  return tl;
}

/**
 * Password field interactions: pivot arms cleanly around exact shoulder coords
 */
export function coverEyes() {
  if (isReducedMotion()) return;
  gsap.killTweensOf(["#armL", "#armR"]);
  const tl = track(gsap.timeline());
  tl.to("#armL", { rotation: 180, svgOrigin: "138 136", duration: 0.28, ease: "power2.out" }, 0)
    .to("#armR", { rotation: -162, svgOrigin: "202 136", duration: 0.28, ease: "power2.out" }, 0);
  return tl;
}

export function uncoverEyes() {
  if (isReducedMotion()) return;
  gsap.killTweensOf(["#armL", "#armR"]);
  const tl = track(gsap.timeline());
  tl.to("#armL", { rotation: 0, svgOrigin: "138 136", duration: 0.25, ease: "power2.out" }, 0)
    .to("#armR", { rotation: 0, svgOrigin: "202 136", duration: 0.25, ease: "power2.out" }, 0);
  return tl;
}

/**
 * Wrong password: subtle card shake + character shrug
 */
export function shrugAndShake(cardEl) {
  if (isReducedMotion()) return;
  const tl = track(gsap.timeline());
  if (cardEl) {
    tl.to(cardEl, { x: -7, duration: 0.06 })
      .to(cardEl, { x: 7, duration: 0.06 })
      .to(cardEl, { x: -5, duration: 0.06 })
      .to(cardEl, { x: 0, duration: 0.08, ease: "power2.out" });
  }
  tl.to(["#armL", "#armR"], { y: -8, rotation: -10, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, 0)
    .to("#head", { rotation: -6, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, 0);
  return tl;
}

/**
 * Home: smooth balance count-up (power2.out, 0.8s)
 */
export function countUp(el, targetAmount) {
  const num = Number(targetAmount) || 0;
  if (isReducedMotion() || num === 0) {
    el.textContent = formatINR(num);
    return;
  }
  const counter = { val: 0 };
  return track(
    gsap.to(counter, {
      val: num,
      duration: 0.8,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = formatINR(counter.val);
      },
      onComplete: () => {
        el.textContent = formatINR(num);
      },
    })
  );
}

/**
 * Home: new wallet card slides gently in while character gestures
 */
export function cardDrop(cardEl) {
  if (isReducedMotion()) return;
  const tl = track(gsap.timeline());
  tl.to("#armR", { rotation: 18, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, 0)
    .fromTo(
      cardEl,
      { y: -16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" },
      0.05
    );
  return tl;
}

/**
 * Send: ink ₹ coin follows #coin-path arc
 */
export function coinTransfer() {
  const coin = document.querySelector("#flying-coin");
  const dots = document.querySelectorAll(".pending-dot");

  if (isReducedMotion()) {
    if (coin) gsap.set(coin, { opacity: 1, x: 230, y: 95 });
    return null;
  }

  const tl = track(gsap.timeline());
  tl.set(coin, { opacity: 1, scale: 0.9 })
    .to(
      coin,
      {
        motionPath: {
          path: "#coin-path",
          align: "#coin-path",
          alignOrigin: [0.5, 0.5],
        },
        duration: 0.9,
        ease: "power2.inOut",
      },
      0.05
    )
    .to("#head", { rotation: 8, svgOrigin: "230 148", duration: 0.3, ease: "power2.out" }, 0.1);

  if (dots.length) {
    tl.to(
      dots,
      {
        y: -4,
        duration: 0.3,
        stagger: 0.1,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      },
      0.1
    );
  }
  return tl;
}

/**
 * Send 201: receiving arena glows briefly in --ok, coin settles cleanly
 */
export function success() {
  const coin = document.querySelector("#flying-coin");
  const arena = document.querySelector(".send-arena");

  if (arena) {
    arena.classList.add("is-glow-ok");
    setTimeout(() => arena.classList.remove("is-glow-ok"), 1600);
  }

  if (isReducedMotion()) {
    if (coin) gsap.set(coin, { opacity: 0 });
    return;
  }

  const tl = track(gsap.timeline());
  tl.to(coin, { scale: 0.6, opacity: 0, duration: 0.22, ease: "power2.out" })
    .to("#to-wallet", { y: -4, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out" }, "<")
    .to("#head", { rotation: 0, svgOrigin: "230 148", duration: 0.25, ease: "power2.out" }, "<");
  return tl;
}

/**
 * Send 400/500: coin glides back to sender
 */
export function failure() {
  const coin = document.querySelector("#flying-coin");
  if (isReducedMotion()) {
    if (coin) gsap.set(coin, { opacity: 0 });
    return;
  }

  const tl = track(gsap.timeline());
  tl.to(coin, {
    motionPath: {
      path: "#coin-path",
      align: "#coin-path",
      alignOrigin: [0.5, 0.5],
      start: 0.65,
      end: 0,
    },
    duration: 0.45,
    ease: "power2.out",
  })
    .to(coin, { opacity: 0, duration: 0.18 })
    .to("#head", { rotation: -8, svgOrigin: "230 148", duration: 0.25, ease: "power2.out" }, 0.1);
  return tl;
}

/**
 * Logout: calm wave goodbye
 */
export function waveBye() {
  if (isReducedMotion()) {
    return gsap.delayedCall(0.15, () => {});
  }
  const tl = track(gsap.timeline());
  tl.to("#armR", { rotation: -24, duration: 0.16, ease: "power2.out" })
    .to("#armR", { rotation: 14, duration: 0.16, yoyo: true, repeat: 2, ease: "sine.inOut" })
    .to("#character-puppet", { opacity: 0, duration: 0.25, ease: "power2.out" });
  return tl;
}
