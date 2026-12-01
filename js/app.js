/*
  Portfolio builder. You should not need to edit this file.
  All content comes from videos.json.
*/
(function () {
  "use strict";

  var YT_ID = /^[A-Za-z0-9_-]{11}$/;
  var lightbox = document.getElementById("lightbox");
  var lightboxFrame = document.getElementById("lightbox-frame");
  var lightboxInner = lightbox.querySelector(".lightbox__inner");
  var lastFocus = null;

  function isRealId(id) { return YT_ID.test(String(id || "").trim()); }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === undefined || value === null || value === false) return;
        if (key === "text") node.textContent = value;
        else node.setAttribute(key, value === true ? "" : value);
      });
    }
    (children || []).forEach(function (child) {
      if (child) node.append(child);
    });
    return node;
  }

  function playIcon() {
    var wrap = el("span", { class: "thumb__play", "aria-hidden": "true" });
    wrap.innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
    return wrap;
  }

  function embedUrl(id) {
    return "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id.trim()) +
      "?autoplay=1&rel=0&playsinline=1&modestbranding=1";
  }

  function makeIframe(video) {
    return el("iframe", {
      src: embedUrl(video.youtubeId),
      title: video.title || "Video",
      allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
      allowfullscreen: true,
      referrerpolicy: "strict-origin-when-cross-origin"
    });
  }

  function thumb(video, large) {
    var box = el("div", { class: "thumb" });
    var id = String(video.youtubeId || "").trim();

    if (video.thumbnail || isRealId(id)) {
      var src = video.thumbnail ||
        "https://i.ytimg.com/vi/" + id + "/" + (large ? "maxresdefault" : "hqdefault") + ".jpg";
      var img = el("img", { src: src, alt: "", loading: large ? "eager" : "lazy", decoding: "async" });
      if (large && !video.thumbnail) {
        img.addEventListener("error", function () {
          img.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
        }, { once: true });
      }
      box.append(img);
    } else {
      box.classList.add("thumb--placeholder");
      box.append(
        el("span", { class: "thumb__ph-tag", text: "Placeholder" }),
        el("span", { class: "thumb__ph-cat", text: video.category || "Featured reel" })
      );
    }
    box.append(playIcon());
    return box;
  }

  function placeholderNotice() {
    var box = el("div", { class: "lightbox__notice" });
    box.innerHTML = "<strong>Video coming soon</strong>" +
      "<span>Add a YouTube ID for this video in <code>videos.json</code>.</span>";
    return box;
  }

  /* ----- Profile text ----- */
  function renderProfile(p) {
    document.querySelectorAll("[data-bind]").forEach(function (node) {
      var value = p[node.getAttribute("data-bind")];
      if (value) node.textContent = value;
    });
    if (p.name) document.title = p.name + " | " + (p.title || "Videographer and Editor");

    var photo = document.getElementById("hero-photo");
    if (p.photo) {
      photo.src = p.photo;
      photo.alt = "Portrait of " + (p.name || "the videographer");
      photo.hidden = false;
    }

    fillList("skills", p.skills);
    fillList("gear", p.gear);

    var list = document.getElementById("contact-list");
    list.innerHTML = "";
    if (p.email) addContact(list, "Email", p.email, "mailto:" + p.email);
    if (p.phone) addContact(list, "Phone", p.phone, "tel:" + p.phone.replace(/[^\d+]/g, ""));
    if (p.instagram) {
      var handle = p.instagram.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, "");
      addContact(list, "Instagram", "@" + handle, "https://instagram.com/" + handle, true);
    }
    if (p.location) list.append(el("li", null, [el("a", null, [el("small", { text: "Based in" }), document.createTextNode(p.location)])]));

    document.getElementById("footer-text").textContent =
      "© " + new Date().getFullYear() + " " + (p.name || "") + (p.location ? ". " + p.location + "." : "");
  }

  function fillList(id, items) {
    var ul = document.getElementById(id);
    ul.innerHTML = "";
    (items || []).forEach(function (item) { ul.append(el("li", { text: item })); });
    ul.parentElement.hidden = !(items && items.length);
  }

  function addContact(list, label, text, href, external) {
    list.append(el("li", null, [
      el("a", { href: href, target: external ? "_blank" : null, rel: external ? "noopener" : null }, [
        el("small", { text: label }), document.createTextNode(text)
      ])
    ]));
  }

  /* ----- Featured reel ----- */
  function renderFeatured(f) {
    var holder = document.getElementById("featured");
    var section = holder.closest(".featured");
    if (!f) { section.hidden = true; return; }

    document.getElementById("featured-title").textContent = f.title || "";
    document.getElementById("featured-role").textContent = f.role || "";
    section.classList.toggle("featured--vertical", !!f.vertical);

    if (f.video) { renderFeaturedVideo(holder, f); return; }

    var t = thumb(f, true);
    holder.innerHTML = "";
    holder.append(t);
    holder.setAttribute("role", "button");
    holder.setAttribute("tabindex", "0");
    holder.setAttribute("aria-label", "Play " + (f.title || "featured reel"));

    function play() {
      if (!isRealId(f.youtubeId)) { openLightbox(f); return; }
      holder.innerHTML = "";
      holder.removeAttribute("role");
      holder.removeAttribute("tabindex");
      holder.removeAttribute("aria-label");
      holder.style.cursor = "default";
      holder.append(makeIframe(f));
      holder.removeEventListener("click", play);
      holder.removeEventListener("keydown", onKey);
    }
    function onKey(e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); }
    }
    holder.addEventListener("click", play);
    holder.addEventListener("keydown", onKey);
  }

  /* Self-hosted reel: plays muted on a loop, with a sound button */
  var SOUND_ON = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none"/></svg>';
  var SOUND_OFF = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none"/></svg>';

  function renderFeaturedVideo(holder, f) {
    holder.innerHTML = "";
    holder.removeAttribute("role");
    holder.removeAttribute("tabindex");
    holder.style.cursor = "default";

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var video = el("video", {
      class: "featured__video", src: f.video, poster: f.poster || null,
      muted: true, loop: true, playsinline: true, preload: "auto",
      autoplay: reduce ? null : true, "aria-label": f.title || "Highlight reel"
    });
    video.muted = true; /* attribute alone is not enough for autoplay in some browsers */

    var btn = el("button", { class: "featured__sound", type: "button", "aria-label": "Turn sound on" });
    btn.innerHTML = SOUND_OFF;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      video.muted = !video.muted;
      if (!video.muted) { video.currentTime = 0; video.play(); }
      btn.innerHTML = video.muted ? SOUND_OFF : SOUND_ON;
      btn.setAttribute("aria-label", video.muted ? "Turn sound on" : "Turn sound off");
      btn.classList.toggle("is-on", !video.muted);
    });

    var playBtn = el("button", { class: "featured__playpause", type: "button", "aria-label": "Pause reel" });
    function sync() {
      playBtn.innerHTML = video.paused
        ? '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
      playBtn.setAttribute("aria-label", video.paused ? "Play reel" : "Pause reel");
    }
    playBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (video.paused) video.play(); else video.pause();
    });
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    video.addEventListener("click", function () { if (video.paused) video.play(); else video.pause(); });

    holder.append(video, el("div", { class: "featured__controls" }, [playBtn, btn]));
    sync();
    if (!reduce) {
      var p = video.play();
      if (p && p.catch) p.catch(function () { sync(); });
    }
  }

  /* ----- Filters and grid ----- */
  function renderFilters(categories, videos) {
    var bar = document.getElementById("filters");
    bar.innerHTML = "";
    var used = categories.filter(function (c) {
      return videos.some(function (v) { return v.category === c; });
    });
    ["All"].concat(used).forEach(function (name, i) {
      var btn = el("button", { class: "filter", type: "button", "aria-pressed": i === 0 ? "true" : "false", text: name });
      btn.addEventListener("click", function () {
        bar.querySelectorAll(".filter").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        renderGrid(videos, name === "All" ? null : name);
      });
      bar.append(btn);
    });
    bar.hidden = used.length < 2;
  }

  function renderGrid(videos, category) {
    var grid = document.getElementById("grid");
    grid.innerHTML = "";
    var shown = videos.filter(function (v) { return !category || v.category === category; });

    if (!shown.length) {
      grid.append(el("p", { class: "grid__empty", text: "No videos here yet." }));
      return;
    }

    shown.forEach(function (video, i) {
      var role = el("p", { class: "card__role" });
      if (video.role) role.append(el("span", { text: video.role }));
      if (video.role && video.category && !category) role.append(document.createTextNode(" · " + video.category));
      else if (!video.role && video.category) role.textContent = video.category;

      var card = el("button", {
        class: "card", type: "button",
        "aria-label": "Play " + (video.title || "video") + (video.role ? ", " + video.role : "")
      }, [
        thumb(video, false),
        el("h3", { class: "card__title", text: video.title || "Untitled" }),
        role
      ]);
      card.style.animationDelay = Math.min(i * 50, 400) + "ms";
      card.addEventListener("click", function () { openLightbox(video); });
      grid.append(card);
    });
  }

  /* ----- Lightbox ----- */
  function openLightbox(video) {
    lastFocus = document.activeElement;
    lightboxFrame.innerHTML = "";
    lightboxFrame.append(isRealId(video.youtubeId) ? makeIframe(video) : placeholderNotice());
    lightboxInner.classList.toggle("is-vertical", !!video.vertical);
    document.getElementById("lightbox-title").textContent = video.title || "";
    document.getElementById("lightbox-role").textContent = video.role || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightbox.querySelector(".lightbox__close").focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxFrame.innerHTML = ""; /* stops playback */
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  lightbox.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "Tab" && !lightbox.hidden) { /* keep focus inside the player */
      e.preventDefault();
      lightbox.querySelector(".lightbox__close").focus();
    }
  });

  /* ----- Start ----- */
  fetch("videos.json", { cache: "no-cache" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      var videos = (data.videos || []).filter(function (v) { return v && !v.hidden; });
      var categories = data.categories || [];
      renderProfile(data.profile || {});
      renderFeatured(data.featured);
      renderFilters(categories, videos);
      renderGrid(videos);
    })
    .catch(function (err) {
      console.error(err);
      var msg = el("p", { class: "load-error" });
      msg.textContent = (location.protocol === "file:")
        ? "This page has to be opened through a local server or GitHub Pages, not by double clicking index.html. See the README."
        : "Could not read videos.json. If you just edited it, check for a missing comma or quote. Details: " + err.message;
      document.querySelector("main").prepend(msg);
    });
})();
