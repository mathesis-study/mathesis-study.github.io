/* Interactieve grafieken bij R04_EuclidischeRuimtemeetkunde.tex.
 *
 * Elke definitie hoort bij één omgeving interactievegrafiek uit de cursus en
 * draagt dezelfde naam als het tweede argument daarvan. De zetter voor de
 * formules naast of onder het bord komt uit web/matrixbord.js.
 *
 * mkpi: gebruikt matrixbord.js
 */
(function () {
  "use strict";

  var G = window.InteractieveGrafieken;
  var M = window.Matrixbord;
  if (!G || !M) return;

  var BEGIN_AZ = 1.37;                       // de camera van de .asy-figuren
  var BEGIN_EL = 0.37;

  /* --- Inproduct, norm, hoek en afstand ------------------------------------ */

  // Twee plaatsvectoren met gehele coördinaten in een draaibaar assenstelsel
  // (JSXGraph 3D, zoals coordinaten-kubus in R02). Naast of onder het bord
  // staan het inproduct, de normen, de hoek en de afstand, uitgerekend met de
  // actuele coördinaten. De beginstand is die van inproduct_verkenner.asy.
  G.registreer("inproduct-verkenner", function (ctx) {
    stijl();
    var BEGIN = { A: [2, 2, 1], B: [0, 3, 4] };
    var AS = 5;                              // lengte van de assen
    var s = { A: BEGIN.A.slice(), B: BEGIN.B.slice() };

    var bord = ctx.maakBord({
      begrenzing: [-8, 7.2, 8, -7.2], assen: false, gelijkeschaal: true
    });
    var view = maakRuimte(bord, [[-AS, AS], [-AS, AS], [-AS, AS]]);
    var ops = maakOpschriften(ctx, view);

    // De assen, over het hele bereik.
    [["x", 0], ["y", 1], ["z", 2]].forEach(function (a) {
      var van = [0, 0, 0], naar = [0, 0, 0];
      van[a[1]] = -AS;
      naar[a[1]] = AS;
      as(ctx, view, van, naar);
      ops.opschrift(naar, a[0], ["middle", "bottom"]);
    });

    var fig = tweeVectoren(ctx, bord, view, ops, s, {
      min: -4, max: 4,
      label: function (naam) { return naam + "(" + s[naam].join(",") + ")"; },
      verander: werkBij
    });

    // Het lijnstuk [AB], waarvan de lengte de afstand |AB| is.
    ctx.stijl(view.create("line3d", [fig.top.A, fig.top.B], {
      strokeWidth: 1.4, dash: 3, fixed: true, highlight: false
    }), "hulp");

    // --- De formules ----------------------------------------------------
    var paneel = document.createElement("div");
    paneel.className = "inp-paneel";
    var links = document.createElement("div");
    var rechts = document.createElement("div");
    paneel.appendChild(links);
    paneel.appendChild(rechts);
    var plaatsPaneel = naastBord(ctx, bord, paneel, [links, rechts]);
    var zet = M.maakZetter();

    function wortel(n) {
      var k = kwadraat(n);
      return plaats(k !== null ? "\\sqrt{" + n + "}=" + k :
        "\\sqrt{" + n + "}\\approx " + ctx.getal(Math.sqrt(n), 2), "\\sqrt{48}\\approx 6.93");
    }

    function werkBij() {
      var a = s.A, b = s.B;
      var p = inp(a, b);
      var nA = inp(a, a), nB = inp(b, b);
      var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      var nd = inp(d, d);
      var graden = hoekInGraden(a, b);
      var cos = p / Math.sqrt(nA * nB);
      var exact = p === 0 || Math.abs(Math.abs(cos) - 1) < 1e-12;
      var hoek = (exact ? "=" : "\\approx ") + ctx.getal(graden, 1) + "^\\circ";

      var producten = [0, 1, 2].map(function (i) {
        return plaats(haak(a[i]) + "\\cdot " + haak(b[i]), "(-4)\\cdot(-4)");
      }).join("+");
      var rechtStand = p === 0 ? "\\quad\\vec A\\bot\\vec B" : "";

      zet([
        [links, "\\(\\displaystyle\\begin{aligned}" +
          "\\vec A\\cdot\\vec B&=x_1\\cdot x_2+y_1\\cdot y_2+z_1\\cdot z_2\\\\" +
          "&=" + producten + "\\\\" +
          "&=" + plaats(p + rechtStand, "-48\\quad\\vec A\\bot\\vec B") +
          "\\end{aligned}\\)"],
        [rechts, "\\(\\displaystyle\\begin{aligned}" +
          "\\|\\vec A\\|&=\\sqrt{x_1^2+y_1^2+z_1^2}=" + wortel(nA) + "\\\\" +
          "\\|\\vec B\\|&=\\sqrt{x_2^2+y_2^2+z_2^2}=" + wortel(nB) + "\\\\" +
          "\\cos\\alpha&=\\frac{\\vec A\\cdot\\vec B}{\\|\\vec A\\|\\cdot\\|\\vec B\\|}" +
          "\\ \\Rightarrow\\ \\alpha" + plaats(hoek, "\\approx 180.0^\\circ") + "\\\\" +
          "|AB|&=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}\\\\" +
          "&=" + wortel(nd) +
          "\\end{aligned}\\)"]
      ]).then(plaatsPaneel);
      ctx.toon("A(" + a.join(", ") + "), B(" + b.join(", ") + "). Inproduct " + p +
        (p === 0 ? ", dus A en B staan loodrecht" : "") +
        ". Norm van A: " + ctx.getal(Math.sqrt(nA), 2) +
        ", norm van B: " + ctx.getal(Math.sqrt(nB), 2) +
        ". Hoek alfa: " + ctx.getal(graden, 1) + " graden. Afstand |AB|: " +
        ctx.getal(Math.sqrt(nd), 2) + ".");
      ops.zet();
      bord.update();
    }

    function herstel() {
      s.A = BEGIN.A.slice();
      s.B = BEGIN.B.slice();
      if (typeof view.setView === "function") view.setView(BEGIN_AZ, BEGIN_EL);
      werkBij();
    }

    werkBij();
    return {
      reset: herstel,
      herschaal: plaatsPaneel,
      vernietig: function () { paneel.remove(); }
    };
  });

  /* --- Definitie en analytische uitdrukking van het inproduct ------------- */

  // Dezelfde figuur als inproduct_definitie.asy, maar draaibaar, met
  // versleepbare punten A en B en drie tabs: de formules met x_1, y_1, ...,
  // een voorbeeld met de definitie en een met de analytische uitdrukking.
  // De voorbeelden rekenen met de actuele punten en komen op hetzelfde getal
  // uit. Alle drie de tabs liggen in het paneel op elkaar, en elke plaats die
  // verandert, houdt de breedte van haar breedste variant: een wissel of een
  // versleept punt verschuift niets.
  G.registreer("inproduct-definitie", function (ctx) {
    stijl();
    var BEGIN = { A: [2, 2, 1], B: [0, 3, 4] };
    var MAX = 4;                             // elke coördinaat in [0, MAX]
    var AS = [4.6, 4.6, 5];                  // lengte van de assen
    var TABS = [
      { naam: "Theoretisch", sleutel: "theorie" },
      { naam: "Voorbeeld definitie", sleutel: "definitie" },
      { naam: "Voorbeeld analytisch", sleutel: "analytisch" }
    ];
    var VA = "\\overrightarrow{A}", VB = "\\overrightarrow{B}";
    var tab = "theorie";
    var s = { A: BEGIN.A.slice(), B: BEGIN.B.slice() };

    var bord = ctx.maakBord({
      // De assen staan enkel positief: de tekening ligt hoger dan O.
      begrenzing: [-6, 9.4, 6.4, -6.8], assen: false, gelijkeschaal: true
    });
    var view = maakRuimte(bord, [[-0.5, 5], [-0.5, 5], [-0.5, 5]]);
    var ops = maakOpschriften(ctx, view);
    function per(teksten) { return function () { return teksten[tab](); }; }
    function leeg() { return ""; }

    // De assen, enkel het positieve deel zoals op papier.
    [["x", 0], ["y", 1], ["z", 2]].forEach(function (a) {
      var e = [0, 0, 0];
      e[a[1]] = AS[a[1]];
      as(ctx, view, [0, 0, 0], e);
      ops.opschrift(e, a[0], ["middle", "bottom"]);
    });

    var fig = tweeVectoren(ctx, bord, view, ops, s, {
      min: 0, max: MAX,
      label: function (naam) {
        if (tab === "theorie") return naam + (naam === "A" ? "(x_1,y_1,z_1)" : "(x_2,y_2,z_2)");
        if (tab === "definitie") return naam;
        return naam + "(" + s[naam].join(",") + ")";
      },
      verander: werkBij
    });

    // De coördinaten in het analytische voorbeeld: van de voet naar de x- en
    // de y-as. In de andere tabs krimpen de stippellijnen tot de voet.
    ["A", "B"].forEach(function (naam) {
      [0, 1].forEach(function (k) {
        function eind(i) {
          return function () {
            var p = s[naam];
            if (tab !== "analytisch") return i < 2 ? p[i] : 0;
            return i === k ? p[i] : 0;
          };
        }
        ctx.stijl(view.create("line3d", [fig.voet[naam], [eind(0), eind(1), eind(2)]], {
          strokeWidth: 1.2, dash: 2, fixed: true, highlight: false
        }), "hulp");
      });
    });

    // De normen langs de vectoren, enkel bij de definitie.
    function half(naam) {
      return [0, 1, 2].map(function (i) { return function () { return s[naam][i] / 2; }; });
    }
    ops.opschrift(half("A"), per({ theorie: leeg, analytisch: leeg,
      definitie: function () { return "\\|" + VA + "\\|=" + normTex(s.A); } }), ["left", "top"]);
    ops.opschrift(half("B"), per({ theorie: leeg, analytisch: leeg,
      definitie: function () { return "\\|" + VB + "\\|=" + normTex(s.B); } }), ["right", "bottom"]);

    // --- Het paneel met de drie tabs op elkaar -------------------------------
    var paneel = document.createElement("div");
    paneel.className = "inp-paneel";
    var vakken = tabVakken(paneel, TABS);
    var plaatsPaneel = naastBord(ctx, bord, paneel, [paneel.firstChild]);
    var zet = M.maakZetter();

    var AB = VA + "\\cdot " + VB;
    var NORMEN = "\\|" + VA + "\\|\\cdot\\|" + VB + "\\|\\cdot\\cos\\alpha";
    var COORD = "x_1\\cdot x_2+y_1\\cdot y_2+z_1\\cdot z_2";
    var BREEDSTE = {
      norm: "\\sqrt{48}",
      cos: "\\frac{48}{\\sqrt{48}\\cdot\\sqrt{48}}",
      hoek: "\\approx 180.0^\\circ",
      punt: "A(4,4,4)",
      product: "4\\cdot 4",
      term: "16",
      som: "48"
    };
    var HOOG = "\\vphantom{\\frac{48}{\\sqrt{48}\\cdot\\sqrt{48}}}";

    // Een norm als geheel getal of als wortel.
    function normTex(p) {
      var n = inp(p, p), k = kwadraat(n);
      return k !== null ? String(k) : "\\sqrt{" + n + "}";
    }
    // cos alpha als vereenvoudigde breuk wanneer beide normen geheel zijn,
    // anders als breuk met de normen in de noemer.
    function cosTex(a, b) {
      var p = inp(a, b);
      var kA = kwadraat(inp(a, a)), kB = kwadraat(inp(b, b));
      if (kA !== null && kB !== null) return breuk(p, kA * kB);
      return "\\frac{" + p + "}{" + normTex(a) + "\\cdot " + normTex(b) + "}";
    }

    function werkBij() {
      var a = s.A, b = s.B;
      var p = inp(a, b);
      var graden = hoekInGraden(a, b);
      var cos = cosTex(a, b);
      var exact = Math.abs(graden - Math.round(graden)) < 1e-9;
      var hoek = (exact ? "=" : "\\approx ") + ctx.getal(graden, 1) + "^\\circ";
      var producten = [0, 1, 2].map(function (i) {
        return plaats(a[i] + "\\cdot " + b[i], BREEDSTE.product);
      }).join("+");
      var termen = [0, 1, 2].map(function (i) {
        return plaats(String(a[i] * b[i]), BREEDSTE.term);
      }).join("+");

      zet([
        [vakken.theorie, "\\(\\displaystyle\\begin{aligned}" +
          "&\\text{Definitie:}\\\\&" + AB + "=" + NORMEN + "\\\\[1.2ex]" +
          "&\\text{Analytisch:}\\\\&" + AB + "=" + COORD + "\\\\[1.2ex]" +
          "&\\text{met } \\alpha=\\widehat{AOB}\\\\[1.2ex]" +
          "&\\text{Het inproduct is een getal, geen vector.}" +
          "\\end{aligned}\\)"],
        [vakken.definitie, "\\(\\displaystyle\\begin{aligned}" +
          "&\\|" + VA + "\\|=" + plaatsLinks(normTex(a) + ",", BREEDSTE.norm + ",") +
          "\\quad \\|" + VB + "\\|=" + plaatsLinks(normTex(b), BREEDSTE.norm) + "\\\\" +
          "&\\cos\\alpha=" + HOOG + plaatsLinks(cos, BREEDSTE.cos) +
          "\\ \\Rightarrow\\ \\alpha" + plaats(hoek, BREEDSTE.hoek) + "\\\\[1.2ex]" +
          AB + "&=" + NORMEN + "\\\\" +
          "&=" + HOOG + plaatsLinks(normTex(a) + "\\cdot " + normTex(b) + "\\cdot " + cos,
                        BREEDSTE.norm + "\\cdot " + BREEDSTE.norm + "\\cdot " + BREEDSTE.cos) +
          "\\\\" +
          "&=" + plaats(String(p), BREEDSTE.som) +
          "\\end{aligned}\\)"],
        [vakken.analytisch, "\\(\\displaystyle\\begin{aligned}" +
          "&" + plaats("A(" + a.join(",") + ")", BREEDSTE.punt) + ",\\quad " +
          plaats("B(" + b.join(",") + ")", BREEDSTE.punt) + "\\\\[1.2ex]" +
          AB + "&=" + COORD + "\\\\" +
          "&=" + producten + "\\\\" +
          "&=" + termen + "\\\\" +
          "&=" + plaats(String(p), BREEDSTE.som) +
          "\\end{aligned}\\)"]
      ]).then(plaatsPaneel);
      toon();
      ops.zet();
      bord.update();
    }

    var knoppen = schakelaar(ctx, TABS, function (sleutel) { kies(sleutel); });
    function toon() {
      var a = s.A, b = s.B, p = inp(a, b);
      var nA = Math.sqrt(inp(a, a)), nB = Math.sqrt(inp(b, b));
      var tekst = {
        theorie: "Definitie: A·B = ‖A‖·‖B‖·cos α. Analytisch: A·B = x1·x2 + y1·y2 + z1·z2.",
        definitie: "‖A‖ = " + ctx.getal(nA, 2) + ", ‖B‖ = " + ctx.getal(nB, 2) +
          " en α is " + ctx.getal(hoekInGraden(a, b), 1) + " graden, dus A·B = " + p + ".",
        analytisch: "A(" + a.join(", ") + ") en B(" + b.join(", ") + "), dus A·B = " +
          [0, 1, 2].map(function (i) { return a[i] + "·" + b[i]; }).join(" + ") +
          " = " + p + "."
      };
      var naam = TABS.filter(function (tb) { return tb.sleutel === tab; })[0].naam;
      ctx.toon(naam + ". " + tekst[tab]);
    }
    function kies(sleutel) {
      tab = sleutel;
      TABS.forEach(function (tb) {
        var aan = tb.sleutel === tab;
        knoppen[tb.sleutel].setAttribute("aria-pressed", aan ? "true" : "false");
        vakken[tb.sleutel].classList.toggle("inp-tab-aan", aan);
      });
      toon();
      ops.zet();
      bord.update();
    }

    function herstel() {
      s.A = BEGIN.A.slice();
      s.B = BEGIN.B.slice();
      if (typeof view.setView === "function") view.setView(BEGIN_AZ, BEGIN_EL);
      kies("theorie");
      werkBij();
    }

    kies("theorie");
    werkBij();
    return {
      reset: herstel,
      herschaal: plaatsPaneel,
      vernietig: function () { paneel.remove(); }
    };
  });

  /* --- Norm van een vector -------------------------------------------------- */

  // Dezelfde figuur als norm_vector.asy, maar draaibaar, met versleepbare
  // punten A en B en twee tabs. Theoretisch toont dat de norm van de vector
  // AB de lengte van het lijnstuk [AB] is; Voorbeeld rekent die norm uit met
  // de coördinaten van AB, en zet de drie componenten als trap langs de assen
  // van A naar B. Opbouw en tabs zoals inproduct-definitie (tabFiguur).
  G.registreer("norm-vector", function (ctx) {
    var BEGIN = { A: [1, 1, 3], B: [3, 3, 2] };
    var VAB = "\\overrightarrow{AB}";
    var s = { A: BEGIN.A.slice(), B: BEGIN.B.slice() };
    var f = tabFiguur(ctx, {
      tabs: [
        { naam: "Theoretisch", sleutel: "theorie" },
        { naam: "Voorbeeld", sleutel: "voorbeeld" }
      ],
      positief: true, formules: formules, tekst: tekst,
      beginstand: function () { s.A = BEGIN.A.slice(); s.B = BEGIN.B.slice(); }
    });

    var fig = tweeVectoren(ctx, f.bord, f.view, f.ops, s, {
      min: 0, max: 4, plaatsvectoren: false, hoek: false,
      toegelaten: nietOpElkaar(s),
      label: function (naam) {
        return f.tab === "theorie" ? letterpunt(naam) : getalpunt(naam, s[naam]);
      },
      verander: f.werkBij
    });

    // De vector AB.
    vector(ctx, f.view, fig.top.A, fig.top.B, "punt");
    f.ops.opschrift(midden(s, "A", "B"), function () {
      if (f.tab === "theorie") return "\\|" + VAB + "\\|=|AB|";
      return "|AB|=" + wortelTex(inp(verschil(s.A, s.B), verschil(s.A, s.B)));
    }, ["left", "bottom"]);

    // De trap van A naar B, enkel in het voorbeeld; in de theorie krimpt hij tot A.
    trap(ctx, f, function () {
      return f.tab === "voorbeeld" ? [s.A, s.B] : [s.A, s.A];
    }, function (i, d) { return d !== 0 ? String(Math.abs(d)) : ""; });

    function formules() {
      var a = s.A, b = s.B, d = verschil(a, b);
      return {
        theorie:
          "&" + VAB + "=\\overrightarrow{B}-\\overrightarrow{A}\\\\" +
          "&\\phantom{" + VAB + "}=(x_2-x_1,\\,y_2-y_1,\\,z_2-z_1)\\\\[1.2ex]" +
          "&\\|" + VAB + "\\|=|AB|\\\\[1.2ex]" +
          "&\\text{De norm van de vector } " + VAB + "\\\\" +
          "&\\text{is de lengte van het lijnstuk } [AB].",
        voorbeeld:
          "&" + puntenTex(s, ["A", "B"]) + "\\\\[1.2ex]" +
          VAB + "&=(" + [0, 1, 2].map(function (i) {
            return plaats(b[i] + "-" + a[i], "4-4");
          }).join(",") + ")\\\\" +
          "&=(" + [0, 1, 2].map(function (i) {
            return plaats(String(d[i]), "-4");
          }).join(",") + ")\\\\[1.2ex]" +
          "\\|" + VAB + "\\|&=\\sqrt{" + kwadratenTex(d) + "}\\\\" +
          "&=" + wortelUit(ctx, inp(d, d)) + "\\\\[1.2ex]" +
          "|AB|&=\\|" + VAB + "\\|"
      };
    }
    function tekst() {
      var d = verschil(s.A, s.B);
      return {
        theorie: "De norm van de vector AB is de lengte van het lijnstuk [AB]: ‖AB‖ = |AB|.",
        voorbeeld: puntenTekst(s, ["A", "B"]) + ", dus AB = (" + d.join(", ") +
          ") en ‖AB‖ = |AB| = " + ctx.getal(norm(d), 2) + "."
      };
    }

    return f.klaar();
  });

  /* --- Inkwadraat van een vector -------------------------------------------- */

  // De plaatsvector van A met zijn coördinaten als trap van O naar A. Theoretisch
  // leidt het inkwadraat af uit de definitie en uit de analytische
  // uitdrukking; Voorbeeld rekent het uit met de actuele coördinaten.
  G.registreer("inkwadraat-vector", function (ctx) {
    var BEGIN = { A: [1, 2, 2] };
    var VA = "\\overrightarrow{A}";
    var s = { A: BEGIN.A.slice() };
    var f = tabFiguur(ctx, {
      tabs: [
        { naam: "Theoretisch", sleutel: "theorie" },
        { naam: "Voorbeeld", sleutel: "voorbeeld" }
      ],
      positief: true, formules: formules, tekst: tekst,
      beginstand: function () { s.A = BEGIN.A.slice(); }
    });

    tweeVectoren(ctx, f.bord, f.view, f.ops, s, {
      namen: ["A"], min: 0, max: 4, hoek: false,
      label: function () {
        return f.tab === "theorie" ? letterpunt("A") : getalpunt("A", s.A);
      },
      verander: f.werkBij
    });

    f.ops.opschrift(midden(s, null, "A"), function () {
      return "\\|" + VA + "\\|" +
        (f.tab === "voorbeeld" ? "=" + wortelTex(inp(s.A, s.A)) : "");
    }, ["right", "bottom"]);

    // De trap van O naar A: de laatste trede valt samen met de stippellijn
    // van de voet naar A.
    trap(ctx, f, function () { return [[0, 0, 0], s.A]; }, function (i, d) {
      if (d === 0) return "";
      return f.tab === "theorie" ? ["x_1", "y_1", "z_1"][i] : String(d);
    });

    function formules() {
      var a = s.A, n = inp(a, a);
      return {
        theorie:
          VA + "^2&=" + VA + "\\cdot " + VA + "\\\\" +
          "&=\\|" + VA + "\\|\\cdot\\|" + VA + "\\|\\cdot\\cos 0^\\circ\\\\" +
          "&=\\|" + VA + "\\|^2\\\\[1.2ex]" +
          VA + "^2&=x_1\\cdot x_1+y_1\\cdot y_1+z_1\\cdot z_1\\\\" +
          "&=x_1^2+y_1^2+z_1^2",
        voorbeeld:
          "&" + puntenTex(s, ["A"]) + "\\\\[1.2ex]" +
          VA + "^2&=" + kwadratenTex(a) + "\\\\" +
          "&=" + [0, 1, 2].map(function (i) {
            return plaats(String(a[i] * a[i]), "16");
          }).join("+") + "\\\\" +
          "&=" + plaats(String(n), "48") + "\\\\[1.2ex]" +
          "\\|" + VA + "\\|&=\\sqrt{" + VA + "^2}=" + wortelUit(ctx, n)
      };
    }
    function tekst() {
      var a = s.A, n = inp(a, a);
      return {
        theorie: "A² = A·A = ‖A‖² = x1² + y1² + z1².",
        voorbeeld: puntenTekst(s, ["A"]) + ", dus A² = " +
          a.map(function (x) { return x * x; }).join(" + ") + " = " + n +
          " en ‖A‖ = " + ctx.getal(Math.sqrt(n), 2) + "."
      };
    }

    return f.klaar();
  });

  /* --- Afstand tussen twee punten ------------------------------------------- */

  // De plaatsvectoren van A en B en het lijnstuk waarvan de lengte gevraagd
  // is. Theoretisch toont beide formules; Voorbeeld oorsprong rekent |OA| uit
  // met een trap van O naar A, Voorbeeld twee punten |AB| met een trap van A
  // naar B.
  G.registreer("afstand-punten", function (ctx) {
    var BEGIN = { A: [1, 2, 2], B: [3, 4, 1] };
    var VA = "\\overrightarrow{A}", VB = "\\overrightarrow{B}";
    var s = { A: BEGIN.A.slice(), B: BEGIN.B.slice() };
    var O = [0, 0, 0];
    var f = tabFiguur(ctx, {
      tabs: [
        { naam: "Theoretisch", sleutel: "theorie" },
        { naam: "Voorbeeld oorsprong", sleutel: "oa" },
        { naam: "Voorbeeld twee punten", sleutel: "ab" }
      ],
      positief: true, formules: formules, tekst: tekst,
      beginstand: function () { s.A = BEGIN.A.slice(); s.B = BEGIN.B.slice(); }
    });

    tweeVectoren(ctx, f.bord, f.view, f.ops, s, {
      min: 0, max: 4, hoek: false,
      toegelaten: nietOpElkaar(s),
      label: function (naam) {
        if (f.tab === "theorie") return letterpunt(naam);
        if (f.tab === "oa" && naam === "B") return "B";
        return getalpunt(naam, s[naam]);
      },
      verander: f.werkBij
    });

    // Het lijnstuk [AB] waarvan de lengte de afstand is; bij Voorbeeld
    // oorsprong is dat [OA].
    function lijnstuk() { return f.tab === "oa" ? [O, s.A] : [s.A, s.B]; }
    var P = [0, 1].map(function (k) {
      return f.view.create("point3d", [0, 1, 2].map(function (i) {
        return function () { return lijnstuk()[k][i]; };
      }), { visible: false });
    });
    ctx.stijl(f.view.create("line3d", P, {
      strokeWidth: 3.5, fixed: true, highlight: false
    }), "secante");

    f.ops.opschrift(midden(s, null, "A"), function () {
      if (f.tab === "theorie") return "|OA|";
      return f.tab === "oa" ? "|OA|=" + wortelTex(inp(s.A, s.A)) : "";
    }, ["right", "bottom"], "secante");
    f.ops.opschrift(midden(s, "A", "B"), function () {
      if (f.tab === "theorie") return "|AB|";
      var d = verschil(s.A, s.B);
      return f.tab === "ab" ? "|AB|=" + wortelTex(inp(d, d)) : "";
    }, ["left", "bottom"], "secante");

    trap(ctx, f, function () {
      if (f.tab === "oa") return [O, s.A];
      if (f.tab === "ab") return [s.A, s.B];
      return [s.A, s.A];
    }, function (i, d) { return d !== 0 ? String(Math.abs(d)) : ""; });

    function formules() {
      var a = s.A, b = s.B, d = verschil(a, b);
      return {
        // Links uitgelijnd met \quad in plaats van een linkerkolom: zo past
        // de lange wortel naast het bord.
        theorie:
          "&|OA|=\\|" + VA + "\\|=\\sqrt{x_1^2+y_1^2+z_1^2}\\\\[1.2ex]" +
          "&|AB|=\\|\\overrightarrow{AB}\\|=\\|" + VB + "-" + VA + "\\|\\\\" +
          "&\\quad=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}",
        oa:
          "&" + puntenTex(s, ["A"]) + "\\\\[1.2ex]" +
          "|OA|&=\\sqrt{" + kwadratenTex(a) + "}\\\\" +
          "&=" + wortelUit(ctx, inp(a, a)),
        ab:
          "&" + puntenTex(s, ["A", "B"]) + "\\\\[1.2ex]" +
          "|AB|&=\\sqrt{" + [0, 1, 2].map(function (i) {
            return plaats("(" + b[i] + "-" + a[i] + ")^2", "(4-4)^2");
          }).join("+") + "}\\\\" +
          "&=\\sqrt{" + kwadratenTex(d) + "}\\\\" +
          "&=" + wortelUit(ctx, inp(d, d))
      };
    }
    function tekst() {
      var d = verschil(s.A, s.B);
      return {
        theorie: "|OA| = ‖A‖ = √(x1² + y1² + z1²) en " +
          "|AB| = ‖B − A‖ = √((x2 − x1)² + (y2 − y1)² + (z2 − z1)²).",
        oa: puntenTekst(s, ["A"]) + ", dus |OA| = " + ctx.getal(norm(s.A), 2) + ".",
        ab: puntenTekst(s, ["A", "B"]) + ", dus |AB| = " + ctx.getal(norm(d), 2) + "."
      };
    }

    return f.klaar();
  });

  /* --- Loodrechte stand van twee vectoren ----------------------------------- */

  // De plaatsvectoren van A en B met de hoek alpha ertussen, of een haakje
  // als ze loodrecht staan. De coördinaten mogen ook negatief zijn, anders
  // kan een inproduct niet 0 worden zonder een coördinaat 0. Voorbeeld rekent
  // het inproduct uit en besluit of A en B loodrecht staan.
  G.registreer("loodrecht-vectoren", function (ctx) {
    var BEGIN = { A: [2, 2, 1], B: [1, -2, 2] };
    var VA = "\\overrightarrow{A}", VB = "\\overrightarrow{B}";
    var s = { A: BEGIN.A.slice(), B: BEGIN.B.slice() };
    var f = tabFiguur(ctx, {
      tabs: [
        { naam: "Theoretisch", sleutel: "theorie" },
        { naam: "Voorbeeld", sleutel: "voorbeeld" }
      ],
      positief: false, formules: formules, tekst: tekst,
      beginstand: function () { s.A = BEGIN.A.slice(); s.B = BEGIN.B.slice(); }
    });

    tweeVectoren(ctx, f.bord, f.view, f.ops, s, {
      min: -4, max: 4,
      label: function (naam) {
        return f.tab === "theorie" ? letterpunt(naam) : getalpunt(naam, s[naam]);
      },
      verander: f.werkBij
    });

    function formules() {
      var a = s.A, b = s.B, p = inp(a, b);
      var besluit = p === 0 ? "\\ \\Rightarrow\\ " + VA + "\\bot " + VB :
        "\\neq 0\\ \\Rightarrow\\ " + VA + "\\not\\bot " + VB;
      return {
        theorie:
          VA + "\\bot " + VB + "&\\Leftrightarrow\\alpha=90^\\circ\\\\" +
          "&\\Leftrightarrow\\cos\\alpha=0\\\\" +
          "&\\Leftrightarrow " + VA + "\\cdot " + VB + "=0\\\\" +
          "&\\Leftrightarrow x_1\\cdot x_2+y_1\\cdot y_2+z_1\\cdot z_2=0",
        // Links uitgelijnd met \quad in plaats van een linkerkolom: zo past
        // de regel met drie producten van negatieve getallen naast het bord.
        voorbeeld:
          "&" + puntenTex(s, ["A", "B"], "B(-4,-4,-4)") + "\\\\[1.2ex]" +
          "&" + VA + "\\cdot " + VB + "=x_1\\cdot x_2+y_1\\cdot y_2+z_1\\cdot z_2\\\\" +
          "&\\quad=" + [0, 1, 2].map(function (i) {
            return plaats(haak(a[i]) + "\\cdot " + haak(b[i]), "(-4)\\cdot(-4)");
          }).join("+") + "\\\\" +
          "&\\quad=" + [0, 1, 2].map(function (i) {
            return plaats(haak(a[i] * b[i]), "(-16)");
          }).join("+") + "\\\\" +
          "&\\quad=" + plaatsLinks(p + besluit,
            "-48\\neq 0\\ \\Rightarrow\\ " + VA + "\\not\\bot " + VB)
      };
    }
    function tekst() {
      var p = inp(s.A, s.B);
      return {
        theorie: "A en B staan loodrecht als en slechts als A·B = 0, " +
          "dus als x1·x2 + y1·y2 + z1·z2 = 0.",
        voorbeeld: puntenTekst(s, ["A", "B"]) + ", dus A·B = " + p + ". " +
          (p === 0 ? "A en B staan loodrecht." :
            "A en B staan niet loodrecht: de hoek is " +
            ctx.getal(hoekInGraden(s.A, s.B), 1) + " graden.")
      };
    }

    return f.klaar();
  });

  /* --- Gedeelde hulpjes ----------------------------------------------------- */

  // Een draaibaar assenstelsel met een paneel van formules in tabs die op
  // elkaar liggen, zoals inproduct-definitie. opties: tabs ([{naam, sleutel}]);
  // positief (enkel de positieve assen, met de tekening boven O, of de hele
  // assen); formules() en tekst(), die per sleutel de regels van een aligned
  // en de tekst onder het bord geven; en beginstand(), die de punten
  // terugzet. f.tab is de gekozen tab, f.werkBij() zet alles opnieuw en
  // f.klaar() kiest de eerste tab en geeft het object voor registreer.
  function tabFiguur(ctx, opties) {
    stijl();
    var tabs = opties.tabs;
    var f = { tab: tabs[0].sleutel };
    var bord = f.bord = ctx.maakBord({
      begrenzing: opties.positief ? [-6, 9.4, 6.4, -6.8] : [-8, 7.2, 8, -7.2],
      assen: false, gelijkeschaal: true
    });
    var view = f.view = maakRuimte(bord, opties.positief ?
      [[-0.5, 5], [-0.5, 5], [-0.5, 5]] : [[-5, 5], [-5, 5], [-5, 5]]);
    var ops = f.ops = maakOpschriften(ctx, view);
    var assen = opties.positief ? [[0, 4.6], [0, 4.6], [0, 5]] : [[-5, 5], [-5, 5], [-5, 5]];
    ["x", "y", "z"].forEach(function (naam, i) {
      var van = [0, 0, 0], naar = [0, 0, 0];
      van[i] = assen[i][0];
      naar[i] = assen[i][1];
      as(ctx, view, van, naar);
      ops.opschrift(naar, naam, ["middle", "bottom"]);
    });

    var paneel = document.createElement("div");
    paneel.className = "inp-paneel";
    var vakken = tabVakken(paneel, tabs);
    var plaatsPaneel = naastBord(ctx, bord, paneel, [paneel.firstChild]);
    var zet = M.maakZetter();
    var knoppen = schakelaar(ctx, tabs, kies);

    function toon() {
      var naam = tabs.filter(function (tb) { return tb.sleutel === f.tab; })[0].naam;
      ctx.toon(naam + ". " + opties.tekst()[f.tab]);
    }
    function kies(sleutel) {
      f.tab = sleutel;
      tabs.forEach(function (tb) {
        var aan = tb.sleutel === f.tab;
        knoppen[tb.sleutel].setAttribute("aria-pressed", aan ? "true" : "false");
        vakken[tb.sleutel].classList.toggle("inp-tab-aan", aan);
      });
      toon();
      ops.zet();
      bord.update();
    }
    f.werkBij = function () {
      var regels = opties.formules();
      zet(tabs.map(function (tb) {
        return [vakken[tb.sleutel],
          "\\(\\displaystyle\\begin{aligned}" + regels[tb.sleutel] + "\\end{aligned}\\)"];
      })).then(plaatsPaneel);
      toon();
      ops.zet();
      bord.update();
    };
    f.klaar = function () {
      function herstel() {
        opties.beginstand();
        if (typeof view.setView === "function") view.setView(BEGIN_AZ, BEGIN_EL);
        kies(tabs[0].sleutel);
        f.werkBij();
      }
      kies(tabs[0].sleutel);
      f.werkBij();
      return {
        reset: herstel,
        herschaal: plaatsPaneel,
        vernietig: function () { paneel.remove(); }
      };
    };
    return f;
  }

  // Een pijl tussen twee punten van de ruimte.
  function vector(ctx, view, van, naar, rol) {
    return ctx.stijl(view.create("line3d", [van, naar], {
      strokeWidth: 2.5, fixed: true, highlight: false, lastArrow: { type: 2, size: 6 }
    }), rol);
  }

  // Het midden van het lijnstuk tussen de punten van s met naam van en naar,
  // als drie functies; van null is O.
  function midden(s, van, naar) {
    return [0, 1, 2].map(function (i) {
      return function () { return ((van ? s[van][i] : 0) + s[naar][i]) / 2; };
    });
  }

  // Een gestippelde trap evenwijdig met de assen, van P naar Q: eerst langs
  // x, dan langs y, dan langs z. eindpunten() geeft [P, Q]; valt Q op P, dan
  // krimpt de trap tot een punt. opschrift(i, d) geeft het opschrift bij de
  // trede langs as i met verschil d.
  function trap(ctx, f, eindpunten, opschrift) {
    function hoekpunt(k, i) {
      var e = eindpunten();
      return i < k ? e[1][i] : e[0][i];
    }
    var H = [0, 1, 2, 3].map(function (k) {
      return f.view.create("point3d", [0, 1, 2].map(function (i) {
        return function () { return hoekpunt(k, i); };
      }), { visible: false });
    });
    [0, 1, 2].forEach(function (i) {
      ctx.stijl(f.view.create("line3d", [H[i], H[i + 1]], {
        strokeWidth: 1.2, dash: 2, fixed: true, highlight: false
      }), "hulp");
      f.ops.opschrift([0, 1, 2].map(function (j) {
        return function () { return (hoekpunt(i, j) + hoekpunt(i + 1, j)) / 2; };
      }), function () {
        var e = eindpunten();
        return opschrift(i, e[1][i] - e[0][i]);
      }, ["middle", "top"], "hulp");
    });
  }

  // A en B mogen niet op elkaar en niet op O vallen.
  function nietOpElkaar(s) {
    return function (naam, nieuw) {
      return nieuw.join() !== "0,0,0" && nieuw.join() !== s[naam === "A" ? "B" : "A"].join();
    };
  }

  function letterpunt(naam) {
    return naam + (naam === "A" ? "(x_1,y_1,z_1)" : "(x_2,y_2,z_2)");
  }
  function getalpunt(naam, p) { return naam + "(" + p.join(",") + ")"; }
  // De punten met hun coördinaten op één regel, elk links uitgelijnd in de
  // breedte van breedste, met de komma ertussen vlak achter het punt.
  function puntenTex(s, namen, breedste) {
    return namen.map(function (naam, k) {
      var komma = k < namen.length - 1 ? "," : "";
      return plaatsLinks(getalpunt(naam, s[naam]) + komma, (breedste || "A(4,4,4)") + komma);
    }).join("\\quad ");
  }
  function puntenTekst(s, namen) {
    return namen.map(function (naam) {
      return naam + "(" + s[naam].join(", ") + ")";
    }).join(" en ");
  }

  function verschil(a, b) { return [0, 1, 2].map(function (i) { return b[i] - a[i]; }); }
  // De kwadraten van de coördinaten van d, elk met de breedte van (-4)^2.
  function kwadratenTex(d) {
    return [0, 1, 2].map(function (i) {
      return plaats(haak(d[i]) + "^2", "(-4)^2");
    }).join("+");
  }
  // Een wortel als geheel getal waar dat kan, anders als wortel.
  function wortelTex(n) {
    var k = kwadraat(n);
    return k !== null ? String(k) : "\\sqrt{" + n + "}";
  }
  // De wortel met haar uitkomst, exact of afgerond.
  function wortelUit(ctx, n) {
    var k = kwadraat(n);
    return plaats(k !== null ? "\\sqrt{" + n + "}=" + k :
      "\\sqrt{" + n + "}\\approx " + ctx.getal(Math.sqrt(n), 2), "\\sqrt{48}\\approx 6.93");
  }

  // Tabs die in het paneel op elkaar liggen, in één rastercel: een wissel
  // verschuift niets. Geeft per sleutel het vak terug.
  function tabVakken(paneel, tabs) {
    var stapel = document.createElement("div");
    stapel.className = "inp-stapel";
    paneel.appendChild(stapel);
    var vakken = {};
    tabs.forEach(function (tb) {
      var vak = document.createElement("div");
      vak.className = "inp-tab";
      stapel.appendChild(vak);
      vakken[tb.sleutel] = vak;
    });
    return vakken;
  }

  // De tabs als één schakelaar: aaneengesloten knoppen die elkaar
  // uitsluiten, met de stijl van de runtime (zoals Letters | Voorbeeld in L03).
  // Geeft per sleutel de knop terug.
  function schakelaar(ctx, tabs, kies) {
    var knoppen = {};
    var groep = document.createElement("span");
    groep.className = "interactieve-grafiek-schakelaar";
    groep.setAttribute("role", "group");
    groep.setAttribute("aria-label", "Weergave");
    tabs.forEach(function (tb) {
      var knop = ctx.knop(tb.naam, function () { kies(tb.sleutel); });
      if (!groep.parentNode) knop.parentNode.insertBefore(groep, knop);
      groep.appendChild(knop);
      knoppen[tb.sleutel] = knop;
    });
    return knoppen;
  }


  function inp(p, q) { return p[0] * q[0] + p[1] * q[1] + p[2] * q[2]; }
  function norm(p) { return Math.sqrt(inp(p, p)); }
  function kwadraat(n) { var k = Math.round(Math.sqrt(n)); return k * k === n ? k : null; }
  function haak(x) { return x < 0 ? "(" + x + ")" : String(x); }
  function hoekInGraden(a, b) {
    var c = inp(a, b) / (norm(a) * norm(b));
    return Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
  }
  function breuk(teller, noemer) {
    function ggd(a, b) { return b ? ggd(b, a % b) : Math.abs(a); }
    var g = ggd(teller, noemer) || 1;
    var t = teller / g, n = noemer / g;
    if (n === 1) return String(t);
    return (t < 0 ? "-" : "") + "\\frac{" + Math.abs(t) + "}{" + n + "}";
  }

  // Elke plaats die verandert, krijgt de breedte van haar breedste variant.
  function plaats(zicht, breedste) {
    return "{\\smash{\\overset{\\displaystyle\\hphantom{" + breedste + "}}{" +
      zicht + "}}}";
  }
  // Hetzelfde, maar links uitgelijnd en zonder \smash: voor een plaats met
  // een breuk, die haar hoogte nodig heeft. De hoogte van de regel houdt
  // dan een \vphantom van de hoogste variant vast.
  function plaatsLinks(zicht, breedste) {
    return "{\\rlap{\\displaystyle " + zicht + "}\\hphantom{" + breedste + "}}";
  }

  // Een draaibaar assenstelsel met parallelle projectie. Een klein beetje van
  // boven en nooit van onder, zodat het xy-vlak nooit op zijn kant staat:
  // dan zou de voet van een punt niet meer te verslepen zijn.
  function maakRuimte(bord, bereik) {
    return bord.create("view3d", [[-6, -6], [12, 12], bereik], {
      projection: "parallel",
      axesPosition: "none",
      xPlaneRear: { visible: false }, yPlaneRear: { visible: false },
      zPlaneRear: { visible: false },
      az: { slider: { visible: false, start: BEGIN_AZ },
            pointer: { enabled: true, key: "none", outside: true } },
      el: { slider: { visible: false, start: BEGIN_EL, min: 0.12, max: Math.PI / 2 },
            continuous: false,
            pointer: { enabled: true, key: "none", outside: true } },
      bank: { slider: { visible: false } }
    });
  }

  function as(ctx, view, van, naar) {
    ctx.stijl(view.create("line3d", [van, naar], {
      strokeWidth: 1.5, fixed: true, highlight: false, lastArrow: { type: 2, size: 7 }
    }), "as");
  }

  // De plaatsvectoren van A en B in s ({A: [x,y,z], B: [x,y,z]}), met hun
  // voet in het xy-vlak, de hoek alpha ertussen en de grepen om ze te
  // verslepen. opties: min en max van elke coördinaat, label(naam) met het
  // opschrift van het punt, en verander() na elke verandering van s.
  // Optioneel: plaatsvectoren en hoek (false laat de pijlen vanuit O of de
  // hoek weg), toegelaten(naam, nieuw) (standaard: niet de nulvector) en
  // namen (standaard ["A", "B"]; met ["A"] enkel A, en dan zonder hoek).
  function tweeVectoren(ctx, bord, view, ops, s, opties) {
    var namen = opties.namen || ["A", "B"];
    function coord(naam, i) { return function () { return s[naam][i]; }; }
    function voet(naam, i) { return function () { return i < 2 ? s[naam][i] : 0; }; }
    var O = view.create("point3d", [0, 0, 0], {
      name: "", withLabel: false, size: 3, fixed: true, highlight: false, showInfobox: false
    });
    ctx.stijl(O.element2D || O, "tekst");
    ops.opschrift([0, 0, 0], "O", ["right", "top"]);

    var tops = {}, voeten = {};
    namen.forEach(function (naam) {
      var top = view.create("point3d", [coord(naam, 0), coord(naam, 1), coord(naam, 2)], {
        name: "", withLabel: false, size: 4, fixed: true, highlight: false,
        showInfobox: false
      });
      var v = view.create("point3d", [voet(naam, 0), voet(naam, 1), voet(naam, 2)], {
        name: "", withLabel: false, size: 2.5, fixed: true, highlight: false,
        showInfobox: false
      });
      ctx.stijl(view.create("line3d", [v, top], {
        strokeWidth: 1.2, dash: 2, fixed: true, highlight: false
      }), "hulp");
      if (opties.plaatsvectoren !== false) {
        ctx.stijl(view.create("line3d", [O, top], {
          strokeWidth: 2.5, fixed: true, highlight: false, lastArrow: { type: 2, size: 6 }
        }), "punt");
      }
      ctx.stijl(top.element2D || top, "punt");
      ctx.stijl(v.element2D || v, "hulp");
      ops.opschrift([coord(naam, 0), coord(naam, 1), coord(naam, 2)],
        function () { return opties.label(naam); }, ["left", "bottom"]);
      tops[naam] = top;
      voeten[naam] = v;
    });

    if (opties.hoek !== false) tekenHoek();

    // --- De hoek alpha ------------------------------------------------------
    // u is de eenheidsvector langs A, w de eenheidsvector loodrecht op A in
    // het vlak OAB, naar de kant van B. Een boog van u naar B met straal r,
    // of een haakje als A en B loodrecht staan. Wat niet past, krimpt tot O.
    function tekenHoek() {
    function hoekbasis() {
      var a = s.A, b = s.B, na = norm(a), nb = norm(b);
      var u = [a[0] / na, a[1] / na, a[2] / na];
      var t = inp(b, u);
      var w = [b[0] - t * u[0], b[1] - t * u[1], b[2] - t * u[2]];
      var nw = norm(w);
      if (nw < 1e-9) return null;            // A en B op één rechte
      w = [w[0] / nw, w[1] / nw, w[2] / nw];
      var r = Math.min(1.2, 0.45 * Math.min(na, nb));
      return { u: u, w: w, r: r, alfa: hoekInGraden(a, b) * Math.PI / 180,
               recht: inp(a, b) === 0 };
    }
    function boogpunt(t, i) {
      var h = hoekbasis();
      if (!h || h.recht) return 0;
      var f = t * h.alfa;
      return h.r * (Math.cos(f) * h.u[i] + Math.sin(f) * h.w[i]);
    }
    ctx.stijl(view.create("curve3d", [
      function (t) { return boogpunt(t, 0); },
      function (t) { return boogpunt(t, 1); },
      function (t) { return boogpunt(t, 2); },
      [0, 1]
    ], { strokeWidth: 1.4, fixed: true, highlight: false, numberPointsHigh: 60,
         numberPointsLow: 30 }), "kromme");
    function haakpunt(k) {
      return [0, 1, 2].map(function (i) {
        return function () {
          var h = hoekbasis();
          if (!h || !h.recht) return 0;
          var c = 0.55 * h.r;
          return c * ((k !== 2 ? h.u[i] : 0) + (k !== 0 ? h.w[i] : 0));
        };
      });
    }
    var H = [0, 1, 2].map(function (k) {
      return view.create("point3d", haakpunt(k), { visible: false });
    });
    ctx.stijl(view.create("line3d", [H[0], H[1]], {
      strokeWidth: 1.4, fixed: true, highlight: false }), "kromme");
    ctx.stijl(view.create("line3d", [H[1], H[2]], {
      strokeWidth: 1.4, fixed: true, highlight: false }), "kromme");
    ops.opschrift([0, 1, 2].map(function (i) {
      return function () {
        var h = hoekbasis();
        if (!h) return 0;
        var f = h.recht ? Math.PI / 4 : h.alfa / 2;
        return 1.25 * h.r * (Math.cos(f) * h.u[i] + Math.sin(f) * h.w[i]);
      };
    }), function () { return hoekbasis() ? "\\alpha" : ""; }, ["middle", "middle"]);
    }

    // --- Slepen -------------------------------------------------------------
    // Zoals in R02: een onzichtbaar 2D-punt boven elke greep. Bij een
    // parallelle projectie volgt de verandering van x, y of z exact uit de
    // verplaatsing van de wijzer. De voet verschuift x en y, het punt zelf z.
    // Elke coördinaat springt naar een geheel getal, en de nulvector is niet
    // toegelaten.
    function beeld(c) {
      var p = view.project3DTo2D(c);
      return [p[1], p[2]];
    }
    function asbeeld(i) {
      var e = [0, 0, 0];
      e[i] = 1;
      var a = beeld(e), o = beeld([0, 0, 0]);
      return [a[0] - o[0], a[1] - o[1]];
    }
    function beperk(x) { return Math.max(opties.min, Math.min(opties.max, Math.round(x))); }
    function langsZ(d) {
      var u = asbeeld(2), n = u[0] * u[0] + u[1] * u[1];
      return n > 1e-9 ? (d[0] * u[0] + d[1] * u[1]) / n : 0;
    }
    function inXY(d) {
      var u = asbeeld(0), v = asbeeld(1);
      var det = u[0] * v[1] - u[1] * v[0];
      if (Math.abs(det) < 1e-3 * Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1])) return null;
      return [(d[0] * v[1] - d[1] * v[0]) / det, (u[0] * d[1] - u[1] * d[0]) / det];
    }

    var grepen = [];
    var sleep = null;
    function plaatsGreep(g) {
      var p = s[g.naam];
      return beeld(g.soort === "top" ? p : [p[0], p[1], 0]);
    }
    namen.forEach(function (naam) {
      // De voet onder het punt: zo blijft het punt bereikbaar wanneer z = 0.
      ["voet", "top"].forEach(function (soort) {
        var g = { naam: naam, soort: soort };
        g.punt = bord.create("point", plaatsGreep(g), {
          name: "", withLabel: false, size: soort === "top" ? 9 : 7, showInfobox: false,
          fillOpacity: 0, strokeOpacity: 0,
          highlightFillOpacity: 0.25, highlightStrokeOpacity: 0.6,
          precision: { touch: 30, mouse: 8 },
          layer: 16
        });
        ctx.stijl(g.punt, soort === "top" ? "punt" : "hulp");
        g.punt.on("down", function () {
          // Valt het punt samen met zijn voet (z = 0), dan beslist de eerste
          // beweging: langs de z-as verandert z, anders x en y.
          var modus = soort === "voet" ? "xy" : (s[naam][2] === 0 ? null : "z");
          sleep = { greep: g, begin: s[naam].slice(), modus: modus,
                    wijzer: [g.punt.X(), g.punt.Y()] };
        });
        g.punt.on("drag", function () {
          if (!sleep || sleep.greep !== g) return;
          var d = [g.punt.X() - sleep.wijzer[0], g.punt.Y() - sleep.wijzer[1]];
          if (!sleep.modus) {
            var lengte = Math.hypot(d[0], d[1]);
            if (lengte < 0.25) return;
            var u = asbeeld(2), nu = Math.hypot(u[0], u[1]);
            var cos = nu > 1e-9 ? Math.abs(d[0] * u[0] + d[1] * u[1]) / (lengte * nu) : 0;
            sleep.modus = cos > 0.9 ? "z" : "xy";
          }
          var nieuw = sleep.begin.slice();
          if (sleep.modus === "z") {
            nieuw[2] = beperk(sleep.begin[2] + langsZ(d));
          } else {
            var xy = inXY(d);
            if (!xy) return;
            nieuw[0] = beperk(sleep.begin[0] + xy[0]);
            nieuw[1] = beperk(sleep.begin[1] + xy[1]);
          }
          if (opties.toegelaten ? !opties.toegelaten(naam, nieuw)
              : nieuw[0] === 0 && nieuw[1] === 0 && nieuw[2] === 0) return;
          if (nieuw.join() === s[naam].join()) return;
          s[naam] = nieuw;
          opties.verander();
        });
        g.punt.on("up", function () {
          sleep = null;
          bord.update();
        });
        grepen.push(g);
      });
    });
    function volgGrepen() {
      grepen.forEach(function (g) {
        if (sleep && sleep.greep === g) return;
        g.punt.coords.setCoordinates(window.JXG.COORDS_BY_USER, plaatsGreep(g));
        g.punt.prepareUpdate().update().updateRenderer();
      });
    }
    bord.on("update", volgGrepen);

    return { top: tops, voet: voeten };
  }

  // Wiskundige opschriften in een 3D-tekening, gezet met de MathJax van de
  // site (zoals in R02). De bron mag een functie zijn; zet() vervangt enkel
  // de opschriften waarvan de bron veranderde. Komt MathJax pas na het bord,
  // dan krijgen de opschriften daarna hun vorm.
  function maakOpschriften(ctx, view) {
    var opschriften = [];
    var cache = {};
    function tex(bron) {
      if (cache[bron]) return cache[bron];
      var mj = window.MathJax;
      if (mj && typeof mj.tex2svg === "function") {
        try {
          cache[bron] = mj.tex2svg(bron, { display: false }).outerHTML;
          return cache[bron];
        } catch (fout) { /* dan de brontekst */ }
      }
      return bron;
    }
    function opschrift(positie, bron, ankers, rol) {
      var t = view.create("text3d", [positie, ""], {
        display: "html", parse: false, useMathJax: false, fixed: true, highlight: false,
        anchorX: ankers[0], anchorY: ankers[1], fontSize: 16,
        cssStyle: "white-space: nowrap; padding: 0 4px; pointer-events: none",
        highlightCssStyle: "white-space: nowrap; padding: 0 4px; pointer-events: none"
      });
      var tekst = t.element2D || t;
      tekst.mathesisBron = typeof bron === "function" ? bron : function () { return bron; };
      tekst.mathesisGezet = null;
      opschriften.push(tekst);
      ctx.stijl(tekst, rol || "tekst");
      return t;
    }
    function zet() {
      opschriften.forEach(function (t) {
        var bron = t.mathesisBron();
        var mj = window.MathJax;
        var klaar = mj && typeof mj.tex2svg === "function";
        var sleutel = (klaar ? "mj:" : "tekst:") + bron;
        if (t.mathesisGezet === sleutel) return;
        t.mathesisGezet = sleutel;
        t.setText(tex(bron));
      });
    }
    var mj = window.MathJax;
    if (mj && mj.startup && mj.startup.promise) {
      mj.startup.promise.then(function () { zet(); view.board.update(); });
    }
    return { opschrift: opschrift, zet: zet };
  }

  // Op een breed bord staan de formules als laag rechts op het bord en
  // schuift de tekening naar het midden van wat links overblijft; op een
  // smal bord staan ze onder het bord. Zo telt het paneel naast de figuur
  // niet mee voor de hoogte die Groot het bord geeft. kolommen zijn de
  // blokken van het paneel; het breedste bepaalt of het naast past. Geeft
  // de functie terug die de plaats opnieuw bepaalt.
  function naastBord(ctx, bord, paneel, kolommen) {
    var BEGRENZING = bord.presBegrenzing.slice();
    var midden = (BEGRENZING[0] + BEGRENZING[2]) / 2;
    var naast = false;
    ctx.element.parentNode.insertBefore(paneel, ctx.element.nextSibling);
    function breedte() {
      return Math.max.apply(null, kolommen.map(function (k) { return k.offsetWidth; }));
    }
    return function plaatsPaneel() {
      var w = ctx.element.clientWidth, h = ctx.element.clientHeight;
      var pw = breedte();
      if (!w || !h || !pw) return;
      var breed = w >= pw + 420;
      if (breed !== naast) {
        naast = breed;
        paneel.classList.toggle("inp-naast", naast);
        if (naast) ctx.element.appendChild(paneel);
        else ctx.element.parentNode.insertBefore(paneel, ctx.element.nextSibling);
      }
      var doos = BEGRENZING.slice();
      if (naast) {
        // Gelijke schaal: de hoogte van het venster bepaalt de eenheid.
        var eenheid = (BEGRENZING[1] - BEGRENZING[3]) / h;
        var vrij = w - breedte() - 40;
        doos[0] = midden - eenheid * vrij / 2;
        doos[2] = doos[0] + eenheid * w;
      }
      if (doos.join() === bord.presBegrenzing.join()) return;
      bord.presBegrenzing = doos;
      bord.setBoundingBox(doos, true);
      bord.fullUpdate();
    };
  }

  // De opmaak van het formulepaneel: onder het bord twee blokken naast
  // elkaar of onder elkaar, op een breed bord een kolom rechts op het bord.
  // Op 1.1rem en niet 1.25rem: zo past het paneel naast de figuur. De tabs
  // van inproduct-definitie liggen in één rastercel op elkaar.
  function stijl() {
    if (document.getElementById("inp-stijl")) return;
    var e = document.createElement("style");
    e.id = "inp-stijl";
    e.textContent =
      ".inp-paneel { display:flex; flex-wrap:wrap; gap:.6rem 2.5rem;" +
      " justify-content:center; margin:.6rem 0 .2rem; font-size:1.1rem;" +
      " color:var(--grafiek-tekst); }" +
      ".inp-paneel.inp-naast { position:absolute; right:1.5rem; top:50%;" +
      " transform:translateY(-50%); margin:0; flex-direction:column;" +
      " flex-wrap:nowrap; align-items:flex-start; gap:1.4rem;" +
      " pointer-events:none; z-index:10; }" +
      ".inp-paneel > div { max-width:100%; }" +
      ".inp-stapel { display:grid; }" +
      ".inp-tab { grid-area:1 / 1; visibility:hidden; }" +
      ".inp-tab.inp-tab-aan { visibility:visible; }" +
      ".inp-paneel mjx-container { margin:0 !important; }";
    document.head.appendChild(e);
  }
})();
