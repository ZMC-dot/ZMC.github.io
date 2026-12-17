/* 左明成 · Mingcheng Zuo — Academic Homepage
   Small, dependency-free progressive enhancements. */

(function () {
  "use strict";

  var root = document.documentElement;
  var themeToggle = document.getElementById("themeToggle");
  var printBtn = document.getElementById("printBtn");
  var header = document.getElementById("siteHeader");
  var toast = document.getElementById("toast");

  /* ---------- Theme ---------- */
  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "切换到浅色模式" : "切换到深色模式"
      );
      themeToggle.setAttribute(
        "title",
        theme === "dark" ? "切换到浅色模式" : "切换到深色模式"
      );
    }
  }

  applyTheme(currentTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {
        /* Ignore storage errors (private mode etc.). */
      }
    });
  }

  /* ---------- Print ---------- */
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  /* ---------- Header shadow on scroll ---------- */
  if (header) {
    var updateHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {
    reduceMotion = false;
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ---------- Active navigation link ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a"));
  var linkById = {};
  navLinks.forEach(function (link) {
    var id = (link.getAttribute("href") || "").replace(/^#/, "");
    if (id) {
      linkById[id] = link;
    }
  });

  var sections = Array.prototype.slice
    .call(document.querySelectorAll("main section[id]"))
    .filter(function (section) {
      return Boolean(linkById[section.id]);
    });

  function clearActive() {
    navLinks.forEach(function (link) {
      link.classList.remove("is-active");
      link.removeAttribute("aria-current");
    });
  }

  function setActive(id) {
    var link = linkById[id];
    if (!link) {
      return;
    }
    clearActive();
    link.classList.add("is-active");
    link.setAttribute("aria-current", "location");
  }

  if ("IntersectionObserver" in window && sections.length) {
    var visibleSections = {};
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            visibleSections[entry.target.id] = true;
          } else {
            delete visibleSections[entry.target.id];
          }
        });

        var activeId = null;
        for (var i = 0; i < sections.length; i += 1) {
          if (visibleSections[sections[i].id]) {
            activeId = sections[i].id;
            break;
          }
        }

        if (activeId) {
          setActive(activeId);
        } else {
          clearActive();
        }
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: 0 }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* ---------- Publication filter ---------- */
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var publications = Array.prototype.slice.call(document.querySelectorAll(".pub"));

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter") || "all";

      filterButtons.forEach(function (item) {
        var isActive = item === button;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", isActive ? "true" : "false");
      });

      publications.forEach(function (pub) {
        var category = pub.getAttribute("data-cat") || "";
        pub.hidden = !(filter === "all" || category === filter);
      });
    });
  });

  /* ---------- Copy email ---------- */
  var copyBtn = document.querySelector("[data-copy-email]");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  function legacyCopy(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-copy-email") || "";
      var done = function () {
        showToast("邮箱已复制：" + email);
      };
      var failed = function () {
        showToast("复制失败，请手动复制：" + email);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done).catch(function () {
          if (legacyCopy(email)) {
            done();
          } else {
            failed();
          }
        });
      } else if (legacyCopy(email)) {
        done();
      } else {
        failed();
      }
    });
  }
})();
