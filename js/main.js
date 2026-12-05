(function () {
  "use strict";

  // Smooth scrolling only after load, so a refresh never animates the page.
  window.addEventListener("load", function () {
    document.documentElement.classList.add("smooth");
  });

  // Phone menu
  var btn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");
  btn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    }
  });

  // Crate filters
  var filterBtns = document.querySelectorAll(".filters button");
  var items = document.querySelectorAll("#crate .item");
  filterBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.dataset.f;
      filterBtns.forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      items.forEach(function (it) { it.hidden = !(f === "all" || it.dataset.type === f); });
    });
  });

  // Copy mailing address
  var copyBtn = document.getElementById("copyPo");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = "Crazy Noise Productions, PO Box 441171, Detroit, MI 48244";
      function selectIt() {
        var r = document.createRange();
        r.selectNodeContents(document.getElementById("po"));
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      }
      function done() {
        copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.textContent = "Copy address"; }, 1600);
      }
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, selectIt);
      else selectIt();
    });
  }
})();
