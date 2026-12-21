// Dört sayfada da çalışan ortak kod

/* ---------- Mobil menü ---------- */
const menuDugmesi = document.getElementById("menu-dugmesi");

// CSS menüyü düğmenin aria-expanded değerine bakarak gösterir ya da gizler;
// ekran okuyucu da menünün açık olup olmadığını aynı değerden öğrenir
function menuyuAyarla(acik) {
  menuDugmesi.setAttribute("aria-expanded", String(acik));
  menuDugmesi.setAttribute("aria-label", acik ? "Menüyü kapat" : "Menüyü aç");
}

function menuAcikMi() {
  return menuDugmesi.getAttribute("aria-expanded") === "true";
}

menuDugmesi.addEventListener("click", () => {
  menuyuAyarla(!menuAcikMi());
});

// Açık menü Escape tuşuyla da kapanır, odak düğmeye döner
document.addEventListener("keydown", (olay) => {
  if (olay.key === "Escape" && menuAcikMi()) {
    menuyuAyarla(false);
    menuDugmesi.focus();
  }
});
