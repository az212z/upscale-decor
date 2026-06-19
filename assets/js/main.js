/* مجموعة الراقي للديكور — main.js (vanilla, guarded) */
(function () {
  "use strict";

  /* ---------- Preloader (always ends display:none) ---------- */
  var preloader = document.getElementById("preloader");
  function hidePreloader() {
    if (!preloader) return;
    preloader.classList.add("hide");
    setTimeout(function () { preloader.style.display = "none"; }, 550);
  }
  window.addEventListener("load", hidePreloader);
  setTimeout(hidePreloader, 1200); // safety fallback

  /* ---------- Mobile full-screen menu ---------- */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobile-menu");
  var menuClose = document.getElementById("menu-close");

  function openMenu() {
    if (!menu) return;
    menu.hidden = false;
    requestAnimationFrame(function () { menu.classList.add("open"); });
    if (burger) burger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("open");
    if (burger) burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    setTimeout(function () { menu.hidden = true; }, 300);
  }
  if (burger) burger.addEventListener("click", openMenu);
  if (menuClose) menuClose.addEventListener("click", closeMenu);
  if (menu) {
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* ---------- Lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightbox-img");
  var lbCap = document.getElementById("lightbox-cap");
  var lbClose = document.getElementById("lightbox-close");

  function openLightbox(src, caption, alt) {
    if (!lightbox || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = alt || caption || "";
    if (lbCap) lbCap.textContent = caption || "";
    lightbox.hidden = false;
    requestAnimationFrame(function () { lightbox.classList.add("open"); });
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(function () { lightbox.hidden = true; if (lbImg) lbImg.src = ""; }, 250);
  }
  document.querySelectorAll(".gallery-item").forEach(function (item) {
    item.addEventListener("click", function () {
      var img = item.querySelector("img");
      openLightbox(item.dataset.src, item.dataset.caption, img ? img.alt : "");
    });
  });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* Escape closes overlays */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (lightbox && !lightbox.hidden) closeLightbox();
      if (menu && !menu.hidden) closeMenu();
    }
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    requestAnimationFrame(function () { toast.classList.add("show"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () { toast.hidden = true; }, 300);
    }, 4000);
  }

  /* ---------- Quote form (localStorage + toast demo) ---------- */
  var form = document.getElementById("quote-form");

  function setError(fieldId, msg) {
    var input = document.getElementById(fieldId);
    var errEl = document.querySelector('.field-error[data-for="' + fieldId + '"]');
    if (errEl) errEl.textContent = msg || "";
    if (input && input.parentElement) {
      input.parentElement.classList.toggle("invalid", !!msg);
    }
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("f-name");
      var phone = document.getElementById("f-phone");
      var service = document.getElementById("f-service");
      var notes = document.getElementById("f-notes");
      var ok = true;
      var firstInvalid = null;

      setError("f-name", ""); setError("f-phone", ""); setError("f-service", "");

      if (!name.value.trim()) { setError("f-name", "الرجاء كتابة الاسم"); ok = false; firstInvalid = firstInvalid || name; }

      var phoneDigits = (phone.value || "").replace(/\D/g, "");
      if (phoneDigits.length < 9) { setError("f-phone", "الرجاء إدخال رقم جوال صحيح"); ok = false; firstInvalid = firstInvalid || phone; }

      if (!service.value) { setError("f-service", "الرجاء اختيار الخدمة"); ok = false; firstInvalid = firstInvalid || service; }

      if (!ok) { if (firstInvalid) firstInvalid.focus(); return; }

      var entry = {
        name: name.value.trim(),
        phone: phone.value.trim(),
        service: service.value,
        notes: notes.value.trim(),
        at: new Date().toISOString()
      };
      try {
        var list = JSON.parse(localStorage.getItem("alraqi_quotes") || "[]");
        list.push(entry);
        localStorage.setItem("alraqi_quotes", JSON.stringify(list));
      } catch (err) { /* storage may be unavailable; demo still confirms */ }

      form.reset();
      showToast("تم استلام طلبك (نموذج تجريبي) — سنتواصل معك قريباً.");
    });
  }

  /* ---------- Scroll reveal (IntersectionObserver + fallback) ---------- */
  var revealEls = document.querySelectorAll(
    ".service-card, .why-list li, .gallery-item, .loc-card, .section-lead, .trust-chip"
  );
  revealEls.forEach(function (el) { el.classList.add("reveal"); });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }
  // safety: ensure nothing stays hidden
  setTimeout(function () {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }, 2500);
})();
