document.getElementById("navToggle").addEventListener("click", function () {
  var nav = document.getElementById("mainNav");
  var open = nav.classList.toggle("open");
  this.setAttribute("aria-expanded", open ? "true" : "false");
});

document.querySelectorAll(".submenu-toggle").forEach(function (button) {
  button.addEventListener("click", function (event) {
    event.preventDefault();
    var parentItem = this.closest(".has-children");
    parentItem.classList.toggle("open-sub");
  });
});
