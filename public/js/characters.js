// ============================================================================
// Hand-Drawn Ink Line Art Characters, Props & Icons
// Black ink strokes (#111111), subtle SVG wobble filter, light hatching,
// 1-2 colour accents (#2348e6 blue, #f26b1d orange), Caveat + Mono annotations.
// ============================================================================

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    node.setAttribute(key, String(val));
  }
  for (const child of children) {
    if (typeof child === "string") node.appendChild(document.createTextNode(child));
    else if (child) node.appendChild(child);
  }
  return node;
}

/**
 * Shared <defs> with subtle hand-drawn wobble filter & hatching pattern
 */
function buildSketchDefs(idPrefix = "sketch") {
  const filterId = `${idPrefix}-wobble`;
  const hatchId = `${idPrefix}-hatch`;

  const defs = svgEl("defs", {}, [
    svgEl("filter", { id: filterId, x: "-10%", y: "-10%", width: "120%", height: "120%" }, [
      svgEl("feTurbulence", {
        type: "turbulence",
        baseFrequency: "0.02",
        numOctaves: "2",
        seed: "7",
        result: "noise",
      }),
      svgEl("feDisplacementMap", {
        in: "SourceGraphic",
        in2: "noise",
        scale: "1.5",
        xChannelSelector: "R",
        yChannelSelector: "G",
      }),
    ]),
    svgEl("pattern", {
      id: hatchId,
      width: "6",
      height: "6",
      patternUnits: "userSpaceOnUse",
      patternTransform: "rotate(35)",
    }, [
      svgEl("line", {
        x1: "0",
        y1: "0",
        x2: "0",
        y2: "6",
        stroke: "#111111",
        "stroke-width": "0.9",
        opacity: "0.22",
      }),
    ]),
  ]);

  return { defs, filterRef: `url(#${filterId})`, hatchRef: `url(#${hatchId})` };
}

/**
 * Handwritten Caveat label + curved hand-drawn arrow + tiny mono caption
 */
function buildHandAnnotation({ x, y, title, caption, arrowPath, color = "#2348e6" }) {
  return svgEl("g", { class: "ink-label" }, [
    svgEl("path", {
      class: "ink-stroke",
      d: arrowPath,
      fill: "none",
      stroke: color,
      "stroke-width": "1.8",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
    svgEl("text", {
      x,
      y,
      fill: color,
      "font-family": "'Caveat', cursive",
      "font-weight": "700",
      "font-size": "21",
      transform: `rotate(-2 ${x} ${y})`,
    }, [title]),
    caption
      ? svgEl("text", {
          x,
          y: Number(y) + 15,
          fill: "#8a8a8a",
          "font-family": "'JetBrains Mono', monospace",
          "font-size": "10",
        }, [caption])
      : null,
  ]);
}

/**
 * Login / Register character leaning on a giant ₹ coin (ink line art).
 */
export function createLoginCharacter() {
  const svg = svgEl("svg", {
    viewBox: "0 0 420 360",
    role: "img",
    "aria-label": "Ink sketch of a person leaning on a rupee coin",
  });

  const { defs, filterRef, hatchRef } = buildSketchDefs("login");
  svg.appendChild(defs);

  const sketchGroup = svgEl("g", { filter: filterRef });

  // Ground sketch line
  sketchGroup.appendChild(svgEl("path", {
    class: "ink-stroke",
    d: "M 48,312 Q 210,309 375,313",
    fill: "none",
    stroke: "#111111",
    "stroke-width": "2",
    "stroke-linecap": "round",
  }));

  // Giant ₹ Coin (ink circle + subtle orange accent)
  const coin = svgEl("g", { id: "giant-coin" }, [
    svgEl("circle", {
      class: "ink-stroke",
      cx: "278",
      cy: "225",
      r: "82",
      fill: hatchRef,
      stroke: "#111111",
      "stroke-width": "2.4",
    }),
    svgEl("circle", {
      class: "ink-stroke",
      cx: "278",
      cy: "225",
      r: "68",
      fill: "#fdfcfa",
      stroke: "#111111",
      "stroke-width": "1.6",
      "stroke-dasharray": "6 5",
    }),
    svgEl("path", {
      class: "ink-stroke",
      d: "M258,196 H298 M258,212 H298 M274,196 C290,196 290,226 272,226 H260 L292,258",
      fill: "none",
      stroke: "#f26b1d",
      "stroke-width": "3.2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
  ]);

  // Character Puppet
  const character = svgEl("g", { id: "character-puppet" }, [
    svgEl("g", { id: "legL", style: "transform-box: fill-box; transform-origin: 50% 10%;" }, [
      svgEl("path", {
        class: "ink-stroke",
        d: "M156,216 C146,252 140,280 136,302",
        fill: "none",
        stroke: "#111111",
        "stroke-width": "2.4",
        "stroke-linecap": "round",
      }),
      svgEl("path", {
        class: "ink-stroke",
        d: "M114,310 C114,297 146,295 148,310 Z",
        fill: hatchRef,
        stroke: "#111111",
        "stroke-width": "2",
      }),
    ]),
    svgEl("g", { id: "legR", style: "transform-box: fill-box; transform-origin: 50% 10%;" }, [
      svgEl("path", {
        class: "ink-stroke",
        d: "M186,216 C196,250 200,276 204,302",
        fill: "none",
        stroke: "#111111",
        "stroke-width": "2.4",
        "stroke-linecap": "round",
      }),
      svgEl("path", {
        class: "ink-stroke",
        d: "M196,310 C196,295 230,297 230,310 Z",
        fill: hatchRef,
        stroke: "#111111",
        "stroke-width": "2",
      }),
    ]),
    svgEl("g", { id: "torso", style: "transform-box: fill-box; transform-origin: 50% 90%;" }, [
      svgEl("path", {
        class: "ink-stroke",
        d: "M138,132 C138,114 202,114 202,132 L210,216 C210,224 130,224 130,216 Z",
        fill: "#fdfcfa",
        stroke: "#111111",
        "stroke-width": "2.4",
      }),
      // Light hatching shadow along right side of torso
      svgEl("path", {
        d: "M190,124 L204,214 L182,218 L174,126 Z",
        fill: hatchRef,
      }),
      // Blue pocket pen accent
      svgEl("path", {
        class: "ink-stroke",
        d: "M158,162 H182 V178 C182,184 158,184 158,178 Z",
        fill: "none",
        stroke: "#111111",
        "stroke-width": "1.8",
      }),
      svgEl("line", {
        class: "ink-stroke",
        x1: "174",
        y1: "152",
        x2: "174",
        y2: "162",
        stroke: "#2348e6",
        "stroke-width": "2.4",
        "stroke-linecap": "round",
      }),
    ]),
    svgEl("g", { id: "head", style: "transform-box: fill-box; transform-origin: 50% 90%;" }, [
      svgEl("rect", {
        class: "ink-stroke",
        x: "163",
        y: "102",
        width: "14",
        height: "16",
        fill: "#fdfcfa",
        stroke: "#111111",
        "stroke-width": "2",
      }),
      svgEl("circle", {
        class: "ink-stroke",
        cx: "170",
        cy: "82",
        r: "24",
        fill: "#fdfcfa",
        stroke: "#111111",
        "stroke-width": "2.4",
      }),
      svgEl("path", {
        class: "ink-stroke",
        d: "M148,74 C150,52 190,52 192,74 C180,66 160,66 148,74 Z",
        fill: "#111111",
      }),
      svgEl("g", { id: "eyes", style: "transform-box: fill-box; transform-origin: 50% 50%;" }, [
        svgEl("circle", { cx: "162", cy: "82", r: "2.6", fill: "#111111" }),
        svgEl("circle", { cx: "178", cy: "82", r: "2.6", fill: "#111111" }),
      ]),
      svgEl("path", {
        id: "mouth",
        class: "ink-stroke",
        d: "M163,93 Q170,99 177,93",
        fill: "none",
        stroke: "#111111",
        "stroke-width": "2",
        "stroke-linecap": "round",
      }),
    ]),
    svgEl("g", { id: "armL" }, [
      svgEl("path", {
        class: "ink-stroke",
        d: "M138,136 C120,154 112,172 114,190",
        fill: "none",
        stroke: "#111111",
        "stroke-width": "2.4",
        "stroke-linecap": "round",
      }),
      svgEl("circle", {
        class: "ink-stroke",
        cx: "114",
        cy: "190",
        r: "9",
        fill: "#fdfcfa",
        stroke: "#111111",
        "stroke-width": "2.2",
      }),
    ]),
    svgEl("g", { id: "armR" }, [
      svgEl("path", {
        class: "ink-stroke",
        d: "M202,136 C222,148 234,162 240,178",
        fill: "none",
        stroke: "#111111",
        "stroke-width": "2.4",
        "stroke-linecap": "round",
      }),
      svgEl("circle", {
        class: "ink-stroke",
        cx: "240",
        cy: "178",
        r: "9",
        fill: "#fdfcfa",
        stroke: "#111111",
        "stroke-width": "2.2",
      }),
    ]),
  ]);

  sketchGroup.appendChild(coin);
  sketchGroup.appendChild(character);
  svg.appendChild(sketchGroup);

  // Handwritten annotations with curved arrows
  svg.appendChild(buildHandAnnotation({
    x: "14",
    y: "42",
    title: "Immutable ledger",
    caption: "DEBIT · CREDIT · never edited",
    arrowPath: "M 108,64 Q 128,84 134,114 M 128,108 L 134,114 L 139,107",
    color: "#2348e6",
  }));

  svg.appendChild(buildHandAnnotation({
    x: "248",
    y: "98",
    title: "INR native",
    caption: "ACID balanced",
    arrowPath: "M 280,120 Q 290,132 282,144 M 277,138 L 282,144 L 288,139",
    color: "#f26b1d",
  }));

  return svg;
}

/**
 * Helper character for Home / Bye screens (ink line art)
 */
export function createHelperCharacter() {
  const svg = svgEl("svg", {
    viewBox: "0 0 430 290",
    role: "img",
    "aria-label": "Ink sketch of a ledger assistant with a piggy bank and rupee coins",
  });

  const { defs, filterRef, hatchRef } = buildSketchDefs("helper");
  svg.appendChild(defs);

  const sketchGroup = svgEl("g", { filter: filterRef });

  // Ground sketch line
  sketchGroup.appendChild(svgEl("path", {
    class: "ink-stroke",
    d: "M 36,260 Q 215,257 404,261",
    fill: "none",
    stroke: "#111111",
    "stroke-width": "2",
    "stroke-linecap": "round",
  }));

  // Hand-drawn ink Piggy Bank on the right
  const piggyBank = svgEl("g", { id: "piggy-bank" }, [
    // Legs
    svgEl("path", { class: "ink-stroke", d: "M304,238 L304,258 M320,242 L320,258 M352,242 L352,258 M366,238 L366,258", stroke: "#111111", "stroke-width": "2.2", "stroke-linecap": "round" }),
    // Body
    svgEl("ellipse", {
      class: "ink-stroke",
      cx: "336",
      cy: "212",
      rx: "48",
      ry: "34",
      fill: "#fdfcfa",
      stroke: "#111111",
      "stroke-width": "2.4",
    }),
    // Belly hatching
    svgEl("path", { d: "M298,224 Q336,248 374,224 Q336,236 298,224 Z", fill: hatchRef }),
    // Snout
    svgEl("ellipse", {
      class: "ink-stroke",
      cx: "286",
      cy: "214",
      rx: "9",
      ry: "12",
      fill: "#fdfcfa",
      stroke: "#111111",
      "stroke-width": "2.2",
    }),
    svgEl("circle", { cx: "284", cy: "211", r: "1.6", fill: "#111111" }),
    svgEl("circle", { cx: "284", cy: "217", r: "1.6", fill: "#111111" }),
    // Ear
    svgEl("path", { class: "ink-stroke", d: "M306,184 L314,168 L326,180", fill: "#fdfcfa", stroke: "#111111", "stroke-width": "2.2", "stroke-linejoin": "round" }),
    // Eye
    svgEl("circle", { cx: "306", cy: "202", r: "2.4", fill: "#111111" }),
    // Curled tail
    svgEl("path", { class: "ink-stroke", d: "M384,206 C398,198 400,214 390,216 C384,218 392,226 402,220", fill: "none", stroke: "#111111", "stroke-width": "2", "stroke-linecap": "round" }),
    // Coin slot
    svgEl("line", { class: "ink-stroke", x1: "326", y1: "184", x2: "348", y2: "184", stroke: "#111111", "stroke-width": "2.8", "stroke-linecap": "round" }),
    // Dropping orange ₹ coin
    svgEl("circle", { class: "ink-stroke", cx: "337", cy: "154", r: "15", fill: "#fdfcfa", stroke: "#f26b1d", "stroke-width": "2.2" }),
    svgEl("path", { class: "ink-stroke", d: "M332,148 H342 M332,152 H342 M336,148 C340,148 340,155 335,155 H332 L341,162", fill: "none", stroke: "#f26b1d", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" }),
  ]);

  // Small stacked banknote + coin on the left
  const moneyStack = svgEl("g", { id: "money-props" }, [
    svgEl("rect", { class: "ink-stroke", x: "52", y: "234", width: "54", height: "24", rx: "4", fill: "#fdfcfa", stroke: "#111111", "stroke-width": "2" }),
    svgEl("circle", { class: "ink-stroke", cx: "79", cy: "246", r: "6", fill: "none", stroke: "#2348e6", "stroke-width": "1.8" }),
    svgEl("circle", { class: "ink-stroke", cx: "118", cy: "248", r: "10", fill: "#fdfcfa", stroke: "#111111", "stroke-width": "2" }),
    svgEl("circle", { class: "ink-stroke", cx: "118", cy: "238", r: "10", fill: "#fdfcfa", stroke: "#f26b1d", "stroke-width": "2" }),
  ]);

  // Character shifted slightly right/center so annotation on top-left never overlaps head
  const character = svgEl("g", {
    id: "character-puppet",
    transform: "translate(24, 0)",
    style: "transform-box: fill-box; transform-origin: 50% 85%;",
  }, [
    svgEl("g", { id: "legL", style: "transform-box: fill-box; transform-origin: 50% 10%;" }, [
      svgEl("path", { class: "ink-stroke", d: "M154,196 L144,248", fill: "none", stroke: "#111111", "stroke-width": "2.4", "stroke-linecap": "round" }),
      svgEl("path", { class: "ink-stroke", d: "M124,254 C124,242 154,242 154,254 Z", fill: hatchRef, stroke: "#111111", "stroke-width": "2" }),
    ]),
    svgEl("g", { id: "legR", style: "transform-box: fill-box; transform-origin: 50% 10%;" }, [
      svgEl("path", { class: "ink-stroke", d: "M186,196 L196,248", fill: "none", stroke: "#111111", "stroke-width": "2.4", "stroke-linecap": "round" }),
      svgEl("path", { class: "ink-stroke", d: "M186,254 C186,242 216,242 216,254 Z", fill: hatchRef, stroke: "#111111", "stroke-width": "2" }),
    ]),
    svgEl("g", { id: "torso", style: "transform-box: fill-box; transform-origin: 50% 90%;" }, [
      svgEl("path", {
        class: "ink-stroke",
        d: "M138,118 C138,100 202,100 202,118 L208,196 C208,204 132,204 132,196 Z",
        fill: "#fdfcfa",
        stroke: "#111111",
        "stroke-width": "2.4",
      }),
      svgEl("path", { d: "M184,112 L202,196 L180,198 L170,114 Z", fill: hatchRef }),
    ]),
    svgEl("g", { id: "armL", style: "transform-box: fill-box; transform-origin: 85% 20%;" }, [
      svgEl("path", { class: "ink-stroke", d: "M138,124 C112,136 102,156 106,170", fill: "none", stroke: "#111111", "stroke-width": "2.4", "stroke-linecap": "round" }),
      svgEl("circle", { class: "ink-stroke", cx: "106", cy: "174", r: "9", fill: "#fdfcfa", stroke: "#111111", "stroke-width": "2" }),
    ]),
    svgEl("g", { id: "armR", style: "transform-box: fill-box; transform-origin: 15% 20%;" }, [
      svgEl("path", { class: "ink-stroke", d: "M202,124 C228,116 244,104 250,86", fill: "none", stroke: "#111111", "stroke-width": "2.4", "stroke-linecap": "round" }),
      svgEl("circle", { class: "ink-stroke", cx: "252", cy: "82", r: "9", fill: "#fdfcfa", stroke: "#2348e6", "stroke-width": "2.2" }),
    ]),
    svgEl("g", { id: "head", style: "transform-box: fill-box; transform-origin: 50% 90%;" }, [
      svgEl("rect", { class: "ink-stroke", x: "163", y: "88", width: "14", height: "16", fill: "#fdfcfa", stroke: "#111111", "stroke-width": "2" }),
      svgEl("circle", { class: "ink-stroke", cx: "170", cy: "70", r: "22", fill: "#fdfcfa", stroke: "#111111", "stroke-width": "2.4" }),
      svgEl("path", { d: "M148,64 C152,42 188,42 192,64 Z", fill: "#111111" }),
      svgEl("g", { id: "eyes", style: "transform-box: fill-box; transform-origin: 50% 50%;" }, [
        svgEl("circle", { cx: "163", cy: "70", r: "2.6", fill: "#111111" }),
        svgEl("circle", { cx: "177", cy: "70", r: "2.6", fill: "#111111" }),
      ]),
      svgEl("path", { id: "mouth", class: "ink-stroke", d: "M163,80 Q170,86 177,80", fill: "none", stroke: "#111111", "stroke-width": "2", "stroke-linecap": "round" }),
    ]),
  ]);

  sketchGroup.appendChild(moneyStack);
  sketchGroup.appendChild(piggyBank);
  sketchGroup.appendChild(character);
  svg.appendChild(sketchGroup);

  svg.appendChild(buildHandAnnotation({
    x: "10",
    y: "42",
    title: "Live balance",
    caption: "SUM(CREDIT) - SUM(DEBIT)",
    arrowPath: "M 116,66 Q 136,84 152,112 M 145,108 L 152,112 L 154,104",
    color: "#2348e6",
  }));

  return svg;
}

/**
 * Upside-down empty wallet ink sketch for 0-balance accounts
 */
export function createEmptyWalletIcon() {
  return svgEl("svg", {
    viewBox: "0 0 96 76",
    "aria-hidden": "true",
  }, [
    svgEl("rect", {
      x: "12",
      y: "14",
      width: "72",
      height: "44",
      rx: "10",
      fill: "#fdfcfa",
      stroke: "#111111",
      "stroke-width": "2",
    }),
    svgEl("path", {
      d: "M16,58 L48,70 L80,58",
      fill: "none",
      stroke: "#111111",
      "stroke-width": "2",
      "stroke-linejoin": "round",
    }),
    svgEl("circle", {
      cx: "48",
      cy: "64",
      r: "4",
      fill: "#fdfcfa",
      stroke: "#f26b1d",
      "stroke-width": "2",
    }),
    svgEl("path", {
      d: "M34,34 L42,28 M54,28 L62,34",
      stroke: "#8a8a8a",
      "stroke-width": "1.8",
      "stroke-linecap": "round",
    }),
  ]);
}

/**
 * Send screen transfer arena: ink-line From Wallet, To Wallet, arc #coin-path,
 * #flying-coin (ink circle + ₹), watching character, and handwritten annotation.
 */
export function createSendArenaSVG() {
  const svg = svgEl("svg", {
    class: "arena-svg",
    viewBox: "0 0 460 280",
    role: "img",
    "aria-label": "Ink sketch of coin transfer between wallets",
  });

  const { defs, filterRef, hatchRef } = buildSketchDefs("send");
  svg.appendChild(defs);

  // Arc path for MotionPathPlugin (clears the centered character's head)
  svg.appendChild(svgEl("path", {
    id: "coin-path",
    class: "ink-stroke",
    d: "M 92,168 Q 230,-8 368,168",
    fill: "none",
    stroke: "#8a8a8a",
    "stroke-width": "1.8",
    "stroke-dasharray": "6 6",
  }));

  const sketchGroup = svgEl("g", { filter: filterRef });

  // Watching Character (drawn directly at x=230, cleanly between both wallets)
  const character = svgEl("g", {
    id: "character-puppet",
  }, [
    svgEl("g", { id: "legL" }, [
      svgEl("path", { class: "ink-stroke", d: "M218,212 L212,244", stroke: "#111111", "stroke-width": "2.2", "stroke-linecap": "round" }),
    ]),
    svgEl("g", { id: "legR" }, [
      svgEl("path", { class: "ink-stroke", d: "M242,212 L248,244", stroke: "#111111", "stroke-width": "2.2", "stroke-linecap": "round" }),
    ]),
    svgEl("g", { id: "head" }, [
      svgEl("rect", { class: "ink-stroke", x: "225", y: "136", width: "10", height: "16", fill: "#fdfcfa", stroke: "#111111", "stroke-width": "2" }),
      svgEl("circle", { class: "ink-stroke", cx: "230", cy: "122", r: "17", fill: "#fdfcfa", stroke: "#111111", "stroke-width": "2.2" }),
      svgEl("path", { d: "M213,116 C217,99 243,99 247,116 Z", fill: "#111111" }),
      svgEl("g", { id: "eyes", style: "transform-box: fill-box; transform-origin: 50% 50%;" }, [
        svgEl("circle", { cx: "224", cy: "122", r: "2", fill: "#111111" }),
        svgEl("circle", { cx: "236", cy: "122", r: "2", fill: "#111111" }),
      ]),
      svgEl("path", { id: "mouth", class: "ink-stroke", d: "M225,130 Q230,134 235,130", fill: "none", stroke: "#111111", "stroke-width": "1.8", "stroke-linecap": "round" }),
    ]),
    svgEl("g", { id: "torso", style: "transform-box: fill-box; transform-origin: 50% 90%;" }, [
      svgEl("path", {
        class: "ink-stroke",
        d: "M204,154 C204,144 256,144 256,154 L260,210 C260,215 200,215 200,210 Z",
        fill: "#fdfcfa",
        stroke: "#111111",
        "stroke-width": "2.2",
      }),
      svgEl("path", { d: "M240,150 L256,210 L238,212 L230,151 Z", fill: hatchRef }),
    ]),
    svgEl("g", { id: "armL" }, [
      svgEl("path", { class: "ink-stroke", d: "M204,158 C190,168 186,180 188,192", fill: "none", stroke: "#111111", "stroke-width": "2.2", "stroke-linecap": "round" }),
      svgEl("circle", { class: "ink-stroke", cx: "188", cy: "194", r: "6.5", fill: "#fdfcfa", stroke: "#111111", "stroke-width": "2" }),
    ]),
    svgEl("g", { id: "armR" }, [
      svgEl("path", { class: "ink-stroke", d: "M256,158 C270,168 274,180 272,192", fill: "none", stroke: "#111111", "stroke-width": "2.2", "stroke-linecap": "round" }),
      svgEl("circle", { class: "ink-stroke", cx: "272", cy: "194", r: "6.5", fill: "#fdfcfa", stroke: "#111111", "stroke-width": "2" }),
    ]),
  ]);

  // From Wallet (ink line art)
  const fromWallet = svgEl("g", {
    id: "from-wallet",
    style: "transform-box: fill-box; transform-origin: 50% 90%;",
  }, [
    svgEl("rect", {
      class: "ink-stroke",
      x: "38",
      y: "168",
      width: "108",
      height: "74",
      rx: "12",
      fill: "#fdfcfa",
      stroke: "#111111",
      "stroke-width": "2.4",
    }),
    svgEl("rect", { x: "44", y: "224", width: "96", height: "12", fill: hatchRef }),
    svgEl("rect", {
      class: "ink-stroke",
      x: "110",
      y: "194",
      width: "40",
      height: "22",
      rx: "6",
      fill: "#fdfcfa",
      stroke: "#111111",
      "stroke-width": "2",
    }),
    svgEl("circle", { cx: "124", cy: "205", r: "3", fill: "#2348e6" }),
  ]);

  // To Wallet (ink line art)
  const toWallet = svgEl("g", {
    id: "to-wallet",
    style: "transform-box: fill-box; transform-origin: 50% 90%;",
  }, [
    svgEl("rect", {
      class: "ink-stroke",
      x: "314",
      y: "168",
      width: "108",
      height: "74",
      rx: "12",
      fill: "#fdfcfa",
      stroke: "#111111",
      "stroke-width": "2.4",
    }),
    svgEl("rect", { x: "320", y: "224", width: "96", height: "12", fill: hatchRef }),
    svgEl("rect", {
      class: "ink-stroke",
      x: "310",
      y: "194",
      width: "40",
      height: "22",
      rx: "6",
      fill: "#fdfcfa",
      stroke: "#111111",
      "stroke-width": "2",
    }),
    svgEl("circle", { cx: "326", cy: "205", r: "3", fill: "#1f9d55" }),
  ]);

  // Flying Coin (ink circle with orange ₹ sign)
  const flyingCoin = svgEl("g", {
    id: "flying-coin",
    opacity: "0",
    style: "transform-box: fill-box; transform-origin: 50% 50%;",
  }, [
    svgEl("circle", {
      cx: "0",
      cy: "0",
      r: "20",
      fill: "#fdfcfa",
      stroke: "#111111",
      "stroke-width": "2.4",
    }),
    svgEl("path", {
      d: "M-6,-7 H6 M-6,-2 H6 M-1,-7 C4,-7 4,2 -2,2 H-6 L5,10",
      fill: "none",
      stroke: "#f26b1d",
      "stroke-width": "2.4",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
  ]);

  sketchGroup.appendChild(character);
  sketchGroup.appendChild(fromWallet);
  sketchGroup.appendChild(toWallet);
  svg.appendChild(sketchGroup);
  svg.appendChild(flyingCoin);

  // Kept for backwards compatibility with any caller
  svg.appendChild(svgEl("g", { id: "confetti-layer" }));

  svg.appendChild(buildHandAnnotation({
    x: "36",
    y: "36",
    title: "Idempotent",
    caption: "1 key · 1 atomic commit",
    arrowPath: "M 100,64 Q 124,80 136,104 M 129,100 L 136,104 L 139,97",
    color: "#2348e6",
  }));

  return svg;
}

/**
 * Kept as no-op so existing imports never break (confetti removed in Paper+Ink style)
 */
export function populateConfetti() {}

/**
 * Clean ink icons for Nav & Status Chips
 */
export function createNavIcon(name) {
  if (name === "home") {
    return svgEl("svg", { viewBox: "0 0 24 24", fill: "none" }, [
      svgEl("path", {
        d: "M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z",
        stroke: "currentColor",
        "stroke-width": "1.9",
        "stroke-linejoin": "round",
      }),
    ]);
  }
  if (name === "send") {
    return svgEl("svg", { viewBox: "0 0 24 24", fill: "none" }, [
      svgEl("path", {
        d: "M21 3L10 14M21 3l-6 18-4-7-7-4 17-7Z",
        stroke: "currentColor",
        "stroke-width": "1.9",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      }),
    ]);
  }
  if (name === "activity") {
    return svgEl("svg", { viewBox: "0 0 24 24", fill: "none" }, [
      svgEl("rect", {
        x: "4",
        y: "3",
        width: "16",
        height: "18",
        rx: "3",
        stroke: "currentColor",
        "stroke-width": "1.9",
      }),
      svgEl("path", {
        d: "M8 8h8M8 12h8M8 16h5",
        stroke: "currentColor",
        "stroke-width": "1.9",
        "stroke-linecap": "round",
      }),
    ]);
  }
  return svgEl("svg", { viewBox: "0 0 24 24", fill: "none" }, [
    svgEl("path", {
      d: "M14 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8M10 12h10m0 0-3-3m3 3-3 3",
      stroke: "currentColor",
      "stroke-width": "1.9",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
  ]);
}

export function createStatusIcon(status) {
  const s = (status || "").toUpperCase();
  if (s === "COMPLETED" || s === "ACTIVE") {
    return svgEl("svg", { viewBox: "0 0 16 16", fill: "none" }, [
      svgEl("path", {
        d: "M3 8.5L6.5 12L13 4.5",
        stroke: "currentColor",
        "stroke-width": "2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      }),
    ]);
  }
  if (s === "PENDING" || s === "FROZEN") {
    return svgEl("svg", { viewBox: "0 0 16 16", fill: "none" }, [
      svgEl("circle", { cx: "8", cy: "8", r: "5.5", stroke: "currentColor", "stroke-width": "1.8" }),
      svgEl("path", { d: "M8 5v3l2 1.5", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round" }),
    ]);
  }
  return svgEl("svg", { viewBox: "0 0 16 16", fill: "none" }, [
    svgEl("path", {
      d: "M4 4l8 8M12 4l-8 8",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
    }),
  ]);
}
