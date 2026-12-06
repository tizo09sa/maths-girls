// Maths Girls Chemistry: draws every <svg data-smiles="..."> as a skeletal structure.
(function () {
  if (!window.SmilesDrawer) return;
  var opts = { width: 220, height: 150, bondThickness: 1.2, fontSizeLarge: 7, fontSizeSmall: 5, padding: 12, terminalCarbons: false, explicitHydrogens: false };
  var drawer = new SmilesDrawer.SvgDrawer(opts);
  document.querySelectorAll('svg[data-smiles]').forEach(function (el) {
    SmilesDrawer.parse(el.getAttribute('data-smiles'), function (tree) {
      try { drawer.draw(tree, el, 'light', null, false); } catch (e) { el.outerHTML = '<code>' + el.getAttribute('data-smiles') + '</code>'; }
    }, function () { el.outerHTML = '<code>' + el.getAttribute('data-smiles') + '</code>'; });
  });
})();
