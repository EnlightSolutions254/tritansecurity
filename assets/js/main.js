/* ==========================================================================
   TRITAN SECURITY — main.js
   Vanilla JS, no dependencies. Handles: page loader, sticky/solid nav,
   mobile nav, scroll-reveal (IntersectionObserver), staggered card reveal,
   animated counters, back-to-top, FAQ accordion, contact form validation.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------- Page loader ---------------------------- */
  var loader = document.querySelector(".loader");
  window.addEventListener("load", function () {
    document.body.classList.remove("is-loading");
    if (loader) {
      setTimeout(function () {
        loader.classList.add("is-hidden");
      }, 350);
    }
  });
  // safety net in case load event is delayed
  setTimeout(function () {
    document.body.classList.remove("is-loading");
    if (loader) loader.classList.add("is-hidden");
  }, 2500);

  /* -------------------------- Sticky header --------------------------- */
  var header = document.querySelector(".site-header");
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  }
  document.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* -------------------------- Mobile nav ------------------------------ */
  var navToggle = document.querySelector(".nav-toggle");
  var mobileNav = document.querySelector(".mobile-nav");
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  /* -------------------------- Back to top ------------------------------ */
  var backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    document.addEventListener(
      "scroll",
      function () {
        if (window.scrollY > 600) backToTop.classList.add("is-visible");
        else backToTop.classList.remove("is-visible");
      },
      { passive: true }
    );
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* -------------------------- Scroll reveal ----------------------------- */
  var revealEls = document.querySelectorAll(".reveal, .stagger");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in-view");
    });
  }

  /* -------------------------- Animated counters -------------------------- */
  var counters = document.querySelectorAll("[data-count]");
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = el.getAttribute("data-count").indexOf(".") > -1 ? 1 : 0;
    var duration = 1800;
    var startTime = null;

    if (reduceMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }

    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = eased * target;
      el.textContent = value.toFixed(decimals);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var counterIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterIO.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach(function (el) {
        counterIO.observe(el);
      });
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* -------------------------- FAQ accordion ------------------------------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      item.parentElement.querySelectorAll(".faq-item").forEach(function (other) {
        other.classList.remove("is-open");
        other.querySelector(".faq-a").style.maxHeight = null;
        other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        a.style.maxHeight = a.scrollHeight + "px";
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* -------------------------- Contact form validation --------------------- */
  var form = document.querySelector("#contact-form");
  if (form) {
    var successBox = document.querySelector(".form-success");

    function showError(field, message) {
      var wrap = field.closest(".field");
      if (!wrap) return;
      wrap.classList.add("has-error");
      var err = wrap.querySelector("small.err");
      if (err) err.textContent = message;
    }
    function clearError(field) {
      var wrap = field.closest(".field");
      if (!wrap) return;
      wrap.classList.remove("has-error");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      var required = form.querySelectorAll("[required]");
      required.forEach(function (field) {
        clearError(field);
        if (!field.value || !field.value.trim()) {
          showError(field, "This field is required.");
          valid = false;
        } else if (field.type === "email") {
          var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!re.test(field.value.trim())) {
            showError(field, "Enter a valid email address.");
            valid = false;
          }
        } else if (field.type === "tel") {
          var reTel = /^[0-9+\-\s()]{7,}$/;
          if (!reTel.test(field.value.trim())) {
            showError(field, "Enter a valid phone number.");
            valid = false;
          }
        }
      });

      if (!valid) {
        var firstError = form.querySelector(".has-error input, .has-error select, .has-error textarea");
        if (firstError) firstError.focus();
        return;
      }

      // No backend wired up — static site. Show success state and reset.
      form.reset();
      form.hidden = true;
      if (successBox) {
        successBox.classList.add("is-visible");
        successBox.setAttribute("tabindex", "-1");
        successBox.focus();
      }
    });
  }

  /* -------------------------- Current year in footer ----------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
