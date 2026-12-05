(function () {
  var url = (window.KITPOOL && window.KITPOOL.CTA_URL || "").trim();
  var ok = /^https:\/\/[^\s]+$/i.test(url);
  document.querySelectorAll("[data-cta]").forEach(function (a) {
    if (ok) { a.setAttribute("href", url); a.setAttribute("rel", "noopener noreferrer"); }
    else { a.setAttribute("href", "#amostra"); }
  });
})();
