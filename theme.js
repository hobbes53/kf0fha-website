// KF0FHA night mode toggle. The saved choice is per browser; first visit follows the phone/computer setting.
(function () {
  var root = document.documentElement;
  var btn = document.getElementById("themeToggle");
  if (!btn) return;
  function set(theme, save) {
    root.setAttribute("data-theme", theme);
    var dark = theme === "dark";
    btn.textContent = dark ? "☀" : "☾";
    btn.setAttribute("aria-label", dark ? "Switch to day mode" : "Switch to night mode");
    btn.title = dark ? "Day mode" : "Night mode";
    if (save) { try { localStorage.setItem("theme", theme); } catch (e) {} }
  }
  set(root.getAttribute("data-theme") === "dark" ? "dark" : "light", false);
  btn.addEventListener("click", function () {
    set(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
  });
})();
