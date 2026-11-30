/* Meer ruimte tussen de rijen van align en alignat op de site. */
(function () {
  "use strict";

  var config = window.MathJax;
  var pakketten = config.tex.packages;
  var erbij = (pakketten["[+]"] = pakketten["[+]"] || []);
  erbij.push("mkpi-align");

  var vorigeReady = config.startup.ready;
  config.startup.ready = function () {
    var tex = MathJax._.input.tex;
    var ParseMethods = tex.ParseMethods.default;
    var ParseUtil = tex.ParseUtil.default;
    var BaseMethods = tex.base.BaseMethods.default;
    var AmsMethods = tex.ams.AmsMethods.AmsMethods;
    var EnvironmentMap = tex.SymbolMap.EnvironmentMap;
    var Configuration = tex.Configuration.Configuration;

    new EnvironmentMap("mkpi-align", ParseMethods.environment, {
      align: ["RuimeAlign", null, true],
      "align*": ["RuimeAlign", null, false],
      alignat: ["RuimeAlignAt", null, true],
      "alignat*": ["RuimeAlignAt", null, false]
    }, {
      RuimeAlign: function (parser, begin, genummerd) {
        var align = BaseMethods.EqnArray(parser, begin, genummerd, true, "rl", ParseUtil.cols(0, 2));
        align.arraydef.rowspacing = "7pt";
        return align;
      },
      RuimeAlignAt: function (parser, begin, genummerd) {
        var align = AmsMethods.AlignAt(parser, begin, genummerd, true);
        align.arraydef.rowspacing = "7pt";
        return align;
      }
    });
    Configuration.create("mkpi-align", { handler: { environment: ["mkpi-align"] } });

    if (vorigeReady) vorigeReady();
    else MathJax.startup.defaultReady();
  };
})();
