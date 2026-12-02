document.getElementById("navToggle").addEventListener("click", function () {
  var nav = document.getElementById("mainNav");
  var open = nav.classList.toggle("open");
  this.setAttribute("aria-expanded", open ? "true" : "false");
});
