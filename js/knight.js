/* Nex — personagem Cavaleiro, 100% em código (SVG vetorial, sem imagens).
   Capacete branco/cinza-claro, visor em H ciano. Expressões: greet, explain, correct, wrong, celebrate, loading, neutral.
   Leve: ~1,5 KB por desenho; animações só de transform/opacity e desligadas com "reduzir movimento". */
(function (root) {
  "use strict";
  var W = "#F4F8FB", W2 = "#E1E9F0", G = "#C3CFDB", G2 = "#A5B4C4", N = "#0B1F3A", C = "#22E4F0";
  var MOODS = { greet: 1, explain: 1, correct: 1, wrong: 1, celebrate: 1, loading: 1, neutral: 1 };
  var BLINK = { greet: 1, explain: 1, wrong: 1, neutral: 1 };

  function line(x1, y1, x2, y2, w, cls) {
    return '<line' + (cls ? ' class="' + cls + '"' : "") + ' x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + C + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  function curve(d, w, extra) { return '<path d="' + d + '" fill="none" stroke="' + C + '" stroke-width="' + w + '" stroke-linecap="round"' + (extra || "") + '/>'; }
  function spark(x, y, s) {
    return '<path class="kn-spark" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0-5L1.5-1.5 5 0 1.5 1.5 0 5-1.5 1.5-5 0-1.5-1.5Z" fill="' + C + '"/>';
  }

  // Conteúdo do visor (H ciano) por emoção. Janela do visor: x 28–92, y 64–85.
  function visor(mood) {
    switch (mood) {
      case "correct":
        return curve("M35 73Q41 65 47 73", 4.5) + curve("M73 73Q79 65 85 73", 4.5) + curve("M50 77Q60 83.5 70 77", 4.5);
      case "celebrate":
        return curve("M35 73Q41 65 47 73", 4.5) + curve("M73 73Q79 65 85 73", 4.5) + '<path d="M51 76Q60 91 69 76Z" fill="' + C + '"/>';
      case "wrong":
        return '<g class="kn-eyes">' + line(44, 67, 39, 81, 7) + line(76, 67, 81, 81, 7) + "</g>" + curve("M49 78Q60 70 71 78", 5);
      case "explain":
        return '<g class="kn-eyes">' + line(41, 68, 41, 81, 7) + line(79, 65, 79, 76, 7) + "</g>" + line(49, 75, 71, 72.5, 5);
      case "loading":
        return line(41, 68, 41, 81, 7, "kn-bar") + line(79, 68, 79, 81, 7, "kn-bar") + curve("M49 74.5H71", 5, ' stroke-dasharray="3 5"');
      default: // greet, neutral
        return '<g class="kn-eyes">' + line(41, 68, 41, 81, 7) + line(79, 68, 79, 81, 7) + "</g>" + curve("M49 74.5Q60 78 71 74.5", 5);
    }
  }
  function extras(mood) {
    if (mood === "celebrate") return spark(12, 22, 1.2) + spark(108, 28, 1) + spark(14, 74, .9) + spark(106, 70, 1.1);
    if (mood === "explain") return '<g><rect x="88" y="0" width="28" height="22" rx="8" fill="' + W + '"/><path d="M92 20L90 28 100 21Z" fill="' + W + '"/><text x="102" y="17" text-anchor="middle" font-size="16" font-weight="800" font-family="system-ui,sans-serif" fill="' + N + '">?</text></g>';
    if (mood === "wrong") return '<path d="M100 40q-5 8 0 12 5-4 0-12z" fill="' + C + '" opacity=".9"/>';
    return "";
  }
  function svg(mood) {
    if (!MOODS[mood]) mood = "neutral";
    return '<svg viewBox="0 0 120 120" role="img" aria-label="Cavaleiro Nex">' +
      '<g class="kn-head" style="transform-box:fill-box;transform-origin:50% 90%">' +
      '<path d="M14 106L60 118 106 106 92 94H28Z" fill="' + G + '"/><path d="M60 118L106 106 92 94H60Z" fill="' + G2 + '"/>' +
      '<path d="M24 84H96L90 104 60 114 30 104Z" fill="' + W + '"/><path d="M60 84H96L90 104 60 114Z" fill="' + W2 + '"/>' +
      '<g fill="' + G2 + '"><rect x="36" y="92" width="4" height="11" rx="2"/><rect x="45" y="94" width="4" height="12" rx="2"/><rect x="53" y="96" width="4" height="11" rx="2"/>' +
      '<rect x="63" y="96" width="4" height="11" rx="2"/><rect x="71" y="94" width="4" height="12" rx="2"/><rect x="80" y="92" width="4" height="11" rx="2"/></g>' +
      '<path d="M60 8C90 8 104 32 102 60H18C16 32 30 8 60 8Z" fill="' + W + '"/><path d="M60 8C90 8 104 32 102 60H60Z" fill="' + W2 + '"/>' +
      '<path d="M60 2L66 14V60H54V14Z" fill="' + G + '"/><path d="M60 2L66 14V60H60Z" fill="' + G2 + '"/>' +
      '<path d="M14 58H106L102 84 86 90H34L18 84Z" fill="' + W + '"/><path d="M60 58H106L102 84 86 90H60Z" fill="' + W2 + '"/>' +
      '<path d="M24 64H96L92 80 82 85H38L28 80Z" fill="' + N + '"/>' +
      '<g class="kn-visor">' + visor(mood) + "</g></g>" + extras(mood) + "</svg>";
  }
  function cls(mood) { return "knight kn-" + mood + (BLINK[mood] ? " kn-blink" : ""); }
  function el(mood, extraCls) {
    var d = document.createElement("div");
    d.setAttribute("data-mood", mood); d.className = cls(mood) + (extraCls ? " " + extraCls : "");
    d.innerHTML = svg(mood); return d;
  }
  function set(node, mood) {
    if (!node || node.getAttribute("data-mood") === mood) return;
    node.setAttribute("data-mood", mood);
    node.className = node.className.replace(/\bkn-\w+\b/g, "").replace(/\bknight\b/, "").replace(/\s+/g, " ").trim() + " " + cls(mood);
    node.innerHTML = svg(mood);
  }
  function mount(host, mood) { if (!host) return null; host.innerHTML = ""; var k = el(mood); host.appendChild(k); return k; }
  root.Knight = { svg: svg, el: el, set: set, mount: mount, moods: Object.keys(MOODS) };
})(typeof window !== "undefined" ? window : this);
