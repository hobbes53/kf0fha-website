// KF0FHA glossary: links the first mention of each unfamiliar term on a page
// to a short explanation (hover shows a one-line definition; tap opens the link).
(function () {
  var W = "https://en.wikipedia.org/wiki/Special:Search?search=";
  var G = "https://www.google.com/search?q=";
  var T = [
    ["bún chả", W + "Bún chả", "Grilled pork and rice noodles with a dipping broth, Hanoi's classic lunch"],
    ["bún bò Huế", W + "Bún bò Huế", "Spicy lemongrass beef noodle soup from Hue"],
    ["cao lầu", W + "Cao lầu", "Chewy pork-and-greens noodles made only in Hoi An"],
    ["bánh mì", W + "Bánh mì", "Vietnamese baguette sandwich"],
    ["bánh khoái", W + "Bánh xèo", "Hue's crispy rice-flour pancake"],
    ["nem lụi", W + "Nem lụi", "Lemongrass pork skewers"],
    ["cơm gà", W + "Cơm gà Hội An", "Hoi An chicken rice"],
    ["white rose", W + "White rose dumpling", "Hoi An's rose-shaped shrimp dumplings"],
    ["fish amok", W + "Amok trey", "Khmer fish curry steamed in banana leaf"],
    ["lok lak", W + "Lok lak", "Cambodian stir-fried beef with a lime-and-pepper dip"],
    ["nom banh chok", W + "Num banhchok", "Khmer rice noodles with fish-and-lemongrass curry"],
    ["phở", W + "Phở", "Vietnam's famous noodle soup"],
    ["cyclo", W + "Cyclo", "Pedal rickshaw"],
    ["deep-water soloing", W + "Deep-water soloing", "Rock climbing over the sea with no ropes; you fall into deep water"],
    ["top-rope", W + "Top rope climbing", "Climbing with the rope anchored above you, the safest way to learn"],
    ["easy rider", G + "Ha Giang Loop easy rider", "A local motorbike driver you ride behind on the back"],
    ["Ha Giang Loop", W + "Hà Giang Loop", "A 3–4 day motorbike circuit through Vietnam's far-north mountains"],
    ["karst", W + "Karst", "Limestone landscape of towers, caves and sinkholes"],
    ["Shan Tuyet", G + "Shan Tuyet tea Ha Giang", "\"Snow\" tea from ancient wild tea trees in the northern mountains"],
    ["open-jaw", W + "Open-jaw ticket", "A ticket that flies into one city and home from another"],
    ["Angkor Pass", G + "Angkor Pass Angkor Enterprise", "The ticket for entering the Angkor temples"],
    ["Grab", W + "Grab Holdings", "Southeast Asia's ride-hailing app, like Uber"],
    ["tuk-tuk", W + "Auto rickshaw", "Motorbike-pulled carriage taxi"],
    ["homestay", W + "Homestay", "Sleeping in a local family's house"],
    ["Hmong", W + "Hmong people", "Highland ethnic group known for hemp weaving and indigo dyeing"],
    ["Nguyen", W + "Nguyễn dynasty", "Vietnam's last royal dynasty, which ruled from Hue"],
    ["Phare", G + "Phare The Cambodian Circus", "Phare, the Cambodian Circus: acrobatics and theater by a social-enterprise arts school"],
    ["Discover Scuba", G + "PADI Discover Scuba Diving", "A supervised try-dive for beginners with no certification"]
  ];
  var SKIP = ["A", "H1", "H2", "H3", "BUTTON", "SELECT", "OPTION", "TH", "SCRIPT", "STYLE", "INPUT", "TEXTAREA", "LABEL"];
  var root = document.querySelector("main");
  if (!root) return;
  function skip(n) {
    for (var e = n.parentElement; e && e !== root; e = e.parentElement) {
      if (SKIP.indexOf(e.tagName) >= 0) return true;
      if (e.classList && (e.classList.contains("tag") || e.classList.contains("votebar") || e.classList.contains("leaflet-container") || e.classList.contains("subnav"))) return true;
    }
    return false;
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  T.forEach(function (t) {
    var re = new RegExp("(^|[^\\p{L}\\p{N}])(" + esc(t[0]) + ")(?![\\p{L}\\p{N}])", "iu");
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      if (skip(n)) continue;
      var m = re.exec(n.nodeValue);
      if (!m) continue;
      var start = m.index + m[1].length, end = start + m[2].length;
      var after = n.splitText(start); after.splitText(end - start);
      var a = document.createElement("a");
      a.className = "gloss"; a.href = t[1]; a.target = "_blank"; a.rel = "noopener";
      a.title = t[2]; a.textContent = after.nodeValue;
      after.parentNode.replaceChild(a, after);
      break;
    }
  });
})();
