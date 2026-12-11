"use strict";

(() => {
  // 1. NAVIGATION MENU JS (jQuery)
  if (typeof window.jQuery !== "undefined") {
    const $jq = window.jQuery;
    const menuIcon = $jq(".toggle-nav");
    const nav = $jq(".nav");
    const navItem = $jq(".nav__item");
    const page = $jq("html, body");

    $jq("video").prop("muted", true);

    $jq(".bg-video-wrap").on("click", function () {
      const video = $jq("video");
      video.prop("muted", !video.prop("muted"));
    });

    menuIcon.on("click", function () {
      $jq(this).toggleClass("toggle-nav--open");

      if (nav.hasClass("nav--open")) {
        navItem.removeClass("nav__item--open");

        setTimeout(function () {
          nav.removeClass("nav--open");
          page.removeClass("nav-open");
        }, 550);
      } else {
        page.addClass("nav-open");
        nav.addClass("nav--open");

        setTimeout(function () {
          navItem.addClass("nav__item--open");
        }, 550);
      }
    });
  }
})();

(() => {
  // 2. SOCIAL PANEL JS
  const floatingBtn = document.querySelector(".floating-btn");
  const closeBtn = document.querySelector(".close-btn");
  const socialPanelContainer = document.querySelector(
    ".social-panel-container"
  );

  if (floatingBtn && socialPanelContainer) {
    floatingBtn.addEventListener("click", () => {
      socialPanelContainer.classList.toggle("visible");
    });
  }

  if (closeBtn && socialPanelContainer) {
    closeBtn.addEventListener("click", () => {
      socialPanelContainer.classList.remove("visible");
    });
  }
})();

(() => {
  // 3. MUSIC PLAYLIST JS (YCP)
  const apikey = atob("QUl6YVN5QllvME5qdWs3Smw3bWlUMmNZUG9ud29LeUtVUFU5TlV3");
  const ids = ["#nK", "#dH", "#dM"];

  const ycpIframeApiCallbacks = [];
  let ycpIframeApiLoading = false;

  function ycpLoadIframeApi(callback) {
    if (window.YT && window.YT.Player) {
      callback();
      return;
    }

    ycpIframeApiCallbacks.push(callback);

    if (ycpIframeApiLoading) return;
    ycpIframeApiLoading = true;

    const previousReadyCallback = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = function () {
      if (typeof previousReadyCallback === "function") {
        previousReadyCallback();
      }

      ycpIframeApiLoading = false;
      ycpIframeApiCallbacks.splice(0).forEach((cb) => cb());
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
  }

  function ycp(selector, j) {
    const n = {
      playlist: 10,
      autoplay: false,
      related: false
    };

    j = j || {};
    j.playlist = j.playlist ?? n.playlist;
    j.autoplay = j.autoplay ?? n.autoplay;
    j.related = j.related ?? n.related;

    const els = selector.startsWith("#")
      ? [document.querySelector(selector)].filter(Boolean)
      : [...document.querySelectorAll(selector)];

    els.forEach((el, i) => {
      if (!el) return;

      const selectorForElement = el.id
        ? `#${el.id}`
        : `.${el.className.split(" ")[0]}`;

      const title = el.dataset.ycp_title || "YCP.js";
      const channel = el.dataset.ycp_channel;

      if (!channel) return;

      el.innerHTML =
        '<div class="ycp">' +
        '<div class="belah ycp_vid_play" title="Play video"></div>' +
        '<div class="belah" id="ycp_youtube_channels' +
        i +
        '"></div>' +
        "</div>";

      if (
        channel.substring(0, 2) === "PL" ||
        channel.substring(0, 2) === "UU"
      ) {
        ycpList(title, channel, "", i, selectorForElement);
      } else {
        const d = channel.substring(0, 2) === "UC" ? "id" : "forUsername";
        ycpPlay(title, channel, d, i, selectorForElement);
      }
    });

    function get(url) {
      return fetch(url).then((response) => {
        if (!response.ok) {
          throw new Error("YouTube API request failed");
        }
        return response.json();
      });
    }

    function ycpPlay(title, channel, identifier, index, elementSelector) {
      get(
        "https://www.googleapis.com/youtube/v3/channels" +
          "?part=contentDetails&" +
          identifier +
          "=" +
          channel +
          "&key=" +
          encodeURIComponent(j.apikey)
      )
        .then((result) => {
          if (!result.items || !result.items.length) return;
          const uploads =
            result.items[0].contentDetails.relatedPlaylists.uploads;
          ycpList(title, uploads, "", index, elementSelector);
        })
        .catch((error) => console.error(error));
    }

    function ycpList(title, playlistId, pageToken, index, elementSelector) {
      get(
        "https://www.googleapis.com/youtube/v3/playlistItems" +
          "?part=status,snippet&maxResults=" +
          j.playlist +
          "&playlistId=" +
          encodeURIComponent(playlistId) +
          "&key=" +
          encodeURIComponent(j.apikey) +
          "&pageToken=" +
          encodeURIComponent(pageToken)
      )
        .then((result) => {
          let markup = '<div class="luhur">';
          markup += '<div class="title">' + title + "</div>";
          markup +=
            '<span class="tombol vid-prev" title="Previous videos">Prev</span> ';
          markup +=
            '<span class="tombol vid-next" title="Next videos">Next</span>';
          markup += '<span class="about" title="ycp.js">';
          markup +=
            '<a href="https://github.com/bachors/ycp.js" target="_BLANK" style="display:none;">❤︎</a>';
          markup += '</span></div><div class="handap">';

          result.items.forEach((item, i) => {
            if (item.status.privacyStatus !== "public") return;

            const videoId = item.snippet.resourceId.videoId;
            ycpPart(videoId, i, index, elementSelector);

            markup +=
              '<div class="play" data-vvv="' +
              videoId +
              '"' +
              ' data-img="' +
              item.snippet.thumbnails.high.url +
              '"' +
              ' title="' +
              escapeHtml(item.snippet.title) +
              '">' +
              '<div class="thumb">' +
              '<img src="' +
              item.snippet.thumbnails.default.url +
              '">' +
              '<span class="duration tm' +
              i +
              '"></span>' +
              "</div>" +
              '<div class="meta">' +
              '<div class="title">' +
              escapeHtml(item.snippet.title) +
              "</div>" +
              '<span class="mute by' +
              i +
              '"></span>' +
              '<span class="mute">' +
              '<span class="views' +
              i +
              '"></span> • ' +
              '<span class="date' +
              i +
              '"></span>' +
              "</span>" +
              "</div>" +
              "</div>";
          });

          markup += "</div>";

          const container = document.querySelector(
            elementSelector + " .ycp div#ycp_youtube_channels" + index
          );

          if (!container) return;

          container.innerHTML = markup;

          const vidPlay = document.querySelectorAll(
            elementSelector + " .ycp div.ycp_vid_play"
          )[index];

          const plays = [...container.querySelectorAll("div.play")];
          let activeVideoId = plays.length ? plays[0].dataset.vvv : null;
          let ytPlayer = null;

          function setActivePlay(videoElement) {
            container
              .querySelectorAll("div.play")
              .forEach((el) => el.classList.remove("vid-active"));

            videoElement.classList.add("vid-active");
            activeVideoId = videoElement.dataset.vvv;
          }

          function playNextVideo() {
            const videos = [...container.querySelectorAll("div.play")];
            const currentIndex = videos.findIndex(
              (el) => el.dataset.vvv === activeVideoId
            );

            if (currentIndex < 0) return;

            if (currentIndex + 1 < videos.length) {
              setActivePlay(videos[currentIndex + 1]);

              if (ytPlayer) {
                ytPlayer.loadVideoById(activeVideoId);
              } else {
                createPlayer(activeVideoId);
              }

              return;
            }

            if (result.nextPageToken) {
              ycpList(
                title,
                playlistId,
                result.nextPageToken,
                index,
                elementSelector
              );
            }
          }

          function createPlayer(videoId) {
            ycpLoadIframeApi(() => {
              if (vidPlay.querySelector("iframe")) {
                vidPlay.querySelector("iframe").remove();
              }

              ytPlayer = new YT.Player(vidPlay, {
                height: "100%",
                width: "100%",
                videoId: videoId,
                playerVars: {
                  autoplay: 1,
                  rel: j.related ? 1 : 0
                },
                events: {
                  onReady(event) {
                    event.target.playVideo();
                  },

                  onStateChange(event) {
                    if (event.data === YT.PlayerState.ENDED) {
                      playNextVideo();
                    }
                  }
                }
              });
            });
          }

          function setPlayer(videoId, imageUrl) {
            activeVideoId = videoId;

            if (!j.autoplay) {
              vidPlay.innerHTML = '<a href="#"></a>';
              vidPlay.style.cssText =
                "background:url(" + imageUrl + ") no-repeat center/cover";
              return;
            }

            createPlayer(videoId);
          }

          if (!result.prevPageToken) {
            if (plays.length) {
              setActivePlay(plays[0]);
              setPlayer(plays[0].dataset.vvv, plays[0].dataset.img);
            }
          } else {
            const prevButton = container.querySelector("span.vid-prev");

            if (prevButton) {
              prevButton.addEventListener("click", (event) => {
                event.preventDefault();
                ycpList(
                  title,
                  playlistId,
                  result.prevPageToken,
                  index,
                  elementSelector
                );
              });
            }
          }

          const nextButton = container.querySelector("span.vid-next");

          if (nextButton) {
            nextButton.addEventListener("click", (event) => {
              event.preventDefault();
              ycpList(
                title,
                playlistId,
                result.nextPageToken,
                index,
                elementSelector
              );
            });
          }

          container.querySelectorAll("div.play").forEach((video) => {
            video.addEventListener("click", (event) => {
              event.preventDefault();
              setActivePlay(video);

              if (j.autoplay && ytPlayer) {
                ytPlayer.loadVideoById(video.dataset.vvv);
              } else {
                setPlayer(video.dataset.vvv, video.dataset.img);
              }
            });
          });

          vidPlay.addEventListener("click", (event) => {
            event.preventDefault();

            const active = container.querySelector("div.play.vid-active");

            if (!active) return;

            createPlayer(active.dataset.vvv);
          });
        })
        .catch((error) => console.error(error));
    }

    function ycpPart(videoId, i, index, elementSelector) {
      get(
        "https://www.googleapis.com/youtube/v3/videos" +
          "?id=" +
          encodeURIComponent(videoId) +
          "&key=" +
          encodeURIComponent(j.apikey) +
          "&part=contentDetails,snippet,statistics"
      )
        .then((result) => {
          if (!result.items || !result.items.length) return;

          const item = result.items[0];
          const duration = item.contentDetails.duration;

          let minutes;
          let seconds;

          if (duration.includes("M")) {
            const parts = duration.split("M");
            minutes = parts[0].replace("PT", "");
            seconds = parts[1] ? parts[1].replace("S", "") : "00";
          } else {
            minutes = "00";
            seconds = duration.split("PT")[1].replace("S", "");
          }

          seconds = seconds.length > 1 ? seconds : "0" + seconds;

          const containerSelector =
            elementSelector + " .ycp div#ycp_youtube_channels" + index;

          const durationElement = document.querySelector(
            containerSelector + " span.tm" + i
          );
          const authorElement = document.querySelector(
            containerSelector + " span.by" + i
          );
          const viewsElement = document.querySelector(
            containerSelector + " span.views" + i
          );
          const dateElement = document.querySelector(
            containerSelector + " span.date" + i
          );

          if (durationElement) {
            durationElement.innerHTML = minutes + ":" + seconds;
          }

          if (authorElement) {
            authorElement.innerHTML = "by " + item.snippet.channelTitle;
          }

          if (viewsElement) {
            viewsElement.innerHTML =
              addCommas(item.statistics.viewCount) + " views";
          }

          if (dateElement) {
            dateElement.innerHTML = timeSince(
              new Date(item.snippet.publishedAt).getTime()
            );
          }
        })
        .catch((error) => console.error(error));
    }

    function timeSince(timestamp) {
      const seconds = Math.floor((Date.now() - timestamp) / 1000);
      let value;

      if ((value = Math.floor(seconds / 31536000)) > 1) {
        return value + " years ago";
      }
      if ((value = Math.floor(seconds / 2592000)) > 1) {
        return value + " months ago";
      }
      if ((value = Math.floor(seconds / 86400)) > 1) {
        return value + " days ago";
      }
      if ((value = Math.floor(seconds / 3600)) > 1) {
        return value + " hours ago";
      }
      if ((value = Math.floor(seconds / 60)) > 1) {
        return value + " minutes ago";
      }

      return Math.floor(seconds) + " seconds ago";
    }

    function addCommas(value) {
      return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    function escapeHtml(value) {
      const div = document.createElement("div");
      div.textContent = value;
      return div.innerHTML;
    }
  }

  ids.forEach((id) => {
    ycp(id, { apikey: apikey, playlist: 10, autoplay: true, related: true });
  });
})();

(() => {
  // 4. ABOUT PHOTO SLIDE JS
  const frame = document.getElementById("frame");
  const track = document.getElementById("track");
  const dotsContainer = document.getElementById("dots");

  if (!frame || !track || !dotsContainer) return;

  const slides = Array.from(track.children);
  const muteButtons = document.querySelectorAll(".mute-video");

  const mutedIconSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" xml:space="preserve" viewBox="0 0 512 512"><path d="M32.78 5.62c-7.5-7.5-19.65-7.5-27.15 0s-7.5 19.66 0 27.15l107.98 107.99H57.6c-31.81 0-57.6 25.79-57.6 57.6v115.15c0 31.81 25.79 57.6 57.6 57.6h94.2c4.7 0 9.24 1.72 12.76 4.85L279.54 478.2c20.64 18.35 53.26 3.7 53.26-23.91v-94.33l146.42 146.42c7.5 7.5 19.66 7.5 27.15 0 7.5-7.5 7.5-19.66 0-27.15zm354.83 300.54 29.13 29.13c11.82-23.92 18.46-50.86 18.46-79.29 0-30.8-7.79-59.84-21.51-85.2-5.05-9.32-16.7-12.79-26.02-7.74-9.33 5.05-12.79 16.7-7.75 26.03 10.76 19.88 16.89 42.66 16.89 66.92-.01 17.68-3.26 34.58-9.2 50.15m57.52 57.52 27.99 27.99C497.76 352.33 512 305.81 512 256c0-56.99-18.64-109.68-50.16-152.23-6.31-8.52-18.34-10.31-26.86-4s-10.31 18.33-4 26.86c26.78 36.16 42.62 80.89 42.62 129.37 0 39.19-10.35 75.93-28.47 107.68M192.51 111.05 332.8 251.34V57.6c0-27.61-32.63-42.26-53.26-23.91z" style="fill:#ffffff"/></svg>
  `;

  const unmutedIconSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" xml:space="preserve" viewBox="0 0 512 512"><path d="M332.8 57.66v396.69c0 27.61-32.63 42.26-53.26 23.91L164.55 376.02a19.16 19.16 0 0 0-12.76-4.85H57.6c-31.81 0-57.6-25.79-57.6-57.6V198.42c0-31.81 25.79-57.6 57.6-57.6h94.2c4.7 0 9.24-1.73 12.76-4.85L279.54 33.74c20.63-18.35 53.26-3.7 53.26 23.92m102.19 42.17c8.52-6.31 20.54-4.52 26.86 4C493.36 146.38 512 199.07 512 256.06s-18.64 109.68-50.16 152.23c-6.31 8.52-18.34 10.31-26.86 4s-10.31-18.33-4-26.86c26.78-36.16 42.62-80.89 42.62-129.37s-15.83-93.21-42.62-129.37c-6.31-8.53-4.52-20.55 4.01-26.86m-47.33 63.28c9.32-5.05 20.98-1.58 26.02 7.74 13.73 25.36 21.51 54.4 21.51 85.2s-7.79 59.84-21.51 85.2c-5.05 9.32-16.7 12.79-26.02 7.74-9.33-5.05-12.8-16.7-7.75-26.02 10.76-19.89 16.89-42.66 16.89-66.92s-6.12-47.04-16.89-66.92c-5.04-9.32-1.58-20.97 7.75-26.02" style="fill:#ffffff"/></svg>
  `;

  let currentIndex = 0;
  let isDragging = false;
  let startX = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;
  let isMuted = true;

  slides.forEach((_, index) => {
    const dot = document.createElement("span");
    dot.classList.add("dot");
    if (index === 0) dot.classList.add("active");
    dotsContainer.appendChild(dot);
  });

  const dots = Array.from(dotsContainer.children);

  function getPositionX(event) {
    return event.type.includes("mouse")
      ? event.pageX
      : event.touches[0].clientX;
  }

  function touchStart(event) {
    if (event.target.closest(".mute-video")) return;
    isDragging = true;
    startX = getPositionX(event);
    track.style.transition = "none";
  }

  function touchMove(event) {
    if (!isDragging) return;
    const currentX = getPositionX(event);
    const diff = currentX - startX;
    const maxTranslate = 0;
    const minTranslate = -(slides.length - 1) * frame.offsetWidth;
    currentTranslate = Math.max(
      minTranslate,
      Math.min(maxTranslate, prevTranslate + diff)
    );
    track.style.transform = `translateX(${currentTranslate}px)`;
  }

  function touchEnd() {
    if (!isDragging) return;
    isDragging = false;

    const movedBy = currentTranslate - prevTranslate;
    const swipeThreshold = frame.offsetWidth * 0.15;

    if (movedBy < -swipeThreshold && currentIndex < slides.length - 1) {
      currentIndex += 1;
    } else if (movedBy > swipeThreshold && currentIndex > 0) {
      currentIndex -= 1;
    }

    updateSlidePosition();
  }

  function syncAllVideosMuteState() {
    slides.forEach((slide) => {
      const video = slide.querySelector("video");
      const btn = slide.querySelector(".mute-video");
      if (video) video.muted = isMuted;
      if (btn) btn.innerHTML = isMuted ? mutedIconSVG : unmutedIconSVG;
    });
  }

  function updateSlidePosition() {
    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === currentIndex);
    });

    slides.forEach((slide, idx) => {
      const video = slide.querySelector("video");
      if (video) {
        if (idx === currentIndex) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      }
    });

    const slideWidth = frame.offsetWidth;
    prevTranslate = currentIndex * -slideWidth;
    currentTranslate = prevTranslate;

    track.style.transition = "transform 0.35s cubic-bezier(0.25, 0.8, 0.25, 1)";
    track.style.transform = `translateX(${prevTranslate}px)`;
  }

  muteButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      isMuted = !isMuted;
      syncAllVideosMuteState();
    });
  });

  frame.addEventListener("touchstart", touchStart, { passive: true });
  frame.addEventListener("touchmove", touchMove, { passive: true });
  frame.addEventListener("touchend", touchEnd);

  frame.addEventListener("mousedown", touchStart);
  frame.addEventListener("mousemove", touchMove);
  frame.addEventListener("mouseup", touchEnd);
  frame.addEventListener("mouseleave", () => {
    if (isDragging) touchEnd();
  });

  window.addEventListener("resize", () => {
    track.style.transition = "none";
    const slideWidth = frame.offsetWidth;
    prevTranslate = currentIndex * -slideWidth;
    currentTranslate = prevTranslate;
    track.style.transform = `translateX(${prevTranslate}px)`;
  });

  syncAllVideosMuteState();
})();

(() => {
  // 5. ENTERTAINMENT (IPTV PLAYER) JS
  const $ = (selector) => document.querySelector(selector);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  if (!$("#results") || !$("#search")) return;

  const BASE = "https://dearbulut.github.io/iptv";
  const API = `${BASE}/api/v1`;

  const state = {
    channels: [],
    filtered: [],
    countries: new Map(),
    categories: new Map(),
    languages: new Map(),
    manifest: null,
    favourites: loadFavourites(),
    rendered: 0,
    pageSize: 60,
    query: "",
    filters: {
      country: "",
      category: "",
      language: "",
      playable: true,
      online: false,
      hd: false,
      favourites: false
    },
    sort: "relevance",
    detailCache: new Map(),
    epgCache: new Map(),
    current: null,
    hls: null,
    secureOnly: false
  };

  const F = {
    ID: 0,
    NAME: 1,
    SEARCH: 2,
    COUNTRY: 3,
    CATEGORIES: 4,
    LANGUAGES: 5,
    LOGO: 6,
    SCORE: 7,
    ONLINE: 8,
    STREAMS: 9,
    QUALITY: 10
  };

  function toggleSidebar(forceOpen) {
    const sidebar = $("#sidebar");
    const backdrop = $("#sidebar-backdrop");
    const toggleBtn = $("#nav-toggle");
    if (!sidebar || !backdrop || !toggleBtn) return;

    const isOpen =
      typeof forceOpen === "boolean"
        ? forceOpen
        : !sidebar.classList.contains("is-open");

    sidebar.classList.toggle("is-open", isOpen);
    backdrop.classList.toggle("is-open", isOpen);
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  function loadFavourites() {
    try {
      return new Set(
        JSON.parse(localStorage.getItem("nexus:favourites") ?? "[]")
      );
    } catch {
      return new Set();
    }
  }

  function saveFavourites() {
    try {
      localStorage.setItem(
        "nexus:favourites",
        JSON.stringify([...state.favourites])
      );
    } catch {
      /* ignore */
    }
  }

  function normalise(value) {
    return value
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[ıİ]/g, "i")
      .replace(/[ğ]/g, "g")
      .replace(/[şç]/g, (c) => (c === "ş" ? "s" : "c"))
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "")
      .trim();
  }

  function scoreClass(score, online) {
    if (online) return "good";
    if (score >= 60) return "good";
    if (score >= 25) return "warn";
    if (score > 0) return "bad";
    return "unknown";
  }

  function initials(name) {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0] ?? "")
      .join("")
      .toUpperCase();
  }

  function formatNumber(value) {
    return new Intl.NumberFormat().format(value);
  }

  function formatTime(iso) {
    const date = new Date(iso);
    return Number.isNaN(date.getTime())
      ? "--:--"
      : date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  async function getJson(path) {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error(`${response.status} ${path}`);
    return response.json();
  }

  async function boot() {
    wireEvents();

    try {
      const [index, manifest] = await Promise.all([
        getJson(`${API}/search.json`),
        getJson(`${API}/index.json`).catch(() => null)
      ]);

      state.channels = index.channels ?? [];
      state.manifest = manifest;
      renderBrandMeta();

      const [countries, categories, languages] = await Promise.all([
        getJson(`${API}/countries.json`).catch(() => []),
        getJson(`${API}/categories.json`).catch(() => []),
        getJson(`${API}/languages.json`).catch(() => [])
      ]);

      const facetLabel = (item) =>
        `${item.name} (${formatNumber(item.playable ?? item.channels ?? 0)})`;
      fillSelect(
        $("#filter-country"),
        countries,
        "code",
        (item) => `${item.flag ? `${item.flag} ` : ""}${facetLabel(item)}`
      );
      fillSelect($("#filter-category"), categories, "id", facetLabel);
      fillSelect($("#filter-language"), languages, "code", facetLabel);

      for (const country of countries)
        state.countries.set(country.code.toLowerCase(), country);
      for (const category of categories)
        state.categories.set(category.id, category);
      for (const language of languages)
        state.languages.set(language.code, language);

      readUrlState();
      applyFilters();
      renderStats();
    } catch (error) {
      if ($("#result-count")) {
        $("#result-count").textContent =
          "Could not load the channel index. Check your network connection or serve over HTTP.";
      }
      console.error(error);
    }
  }

  function fillSelect(select, items, valueKey, labelOf) {
    if (!select || !Array.isArray(items) || items.length === 0) return;
    const fragment = document.createDocumentFragment();
    for (const item of [...items].sort(
      (a, b) => (b.playable ?? 0) - (a.playable ?? 0)
    )) {
      if ((item.playable ?? item.channels ?? 0) === 0) continue;
      const option = el("option", null, labelOf(item));
      option.value = String(item[valueKey]).toLowerCase();
      fragment.append(option);
    }
    select.append(fragment);
  }

  function renderBrandMeta() {
    const brandMeta = $("#brand-meta");
    const footerMeta = $("#footer-meta");
    if (!state.manifest) {
      if (brandMeta) {
        brandMeta.textContent = `${formatNumber(
          state.channels.length
        )} channels`;
      }
      return;
    }
    const { counts, generated_at: generatedAt } = state.manifest;
    const playable = counts.playable_channels ?? counts.channels;
    if (brandMeta) {
      brandMeta.textContent = `${formatNumber(
        playable
      )} playable · ${formatNumber(counts.online_streams)} live`;
    }
    if (footerMeta) {
      footerMeta.textContent =
        `Last updated ${new Date(generatedAt).toLocaleString()} · ` +
        `${formatNumber(counts.streams)} streams · ${formatNumber(
          counts.epg_programmes
        )} EPG entries · ` +
        `data from ${state.manifest.upstream?.source ?? "upstream"}`;
    }
  }

  function renderStats() {
    const statsEl = $("#stats");
    if (!statsEl) return;
    const withStream = state.channels.filter((row) => row[F.STREAMS] > 0);
    const online = state.channels.filter((row) => row[F.ONLINE] === 1).length;
    const hd = withStream.filter(
      (row) => parseInt(row[F.QUALITY], 10) >= 720
    ).length;
    statsEl.innerHTML = "";
    const rows = [
      ["With a stream", formatNumber(withStream.length)],
      ["Working now", formatNumber(online)],
      ["HD or better", formatNumber(hd)],
      ["Indexed total", formatNumber(state.channels.length)],
      ["Favourites", formatNumber(state.favourites.size)]
    ];
    for (const [label, value] of rows) {
      const line = el("div");
      line.append(el("span", null, label), el("b", null, value));
      statsEl.append(line);
    }
  }

  function applyFilters(resetScroll = true) {
    const query = normalise(state.query);
    const { country, category, language, playable, online, hd, favourites } =
      state.filters;

    let rows = state.channels;

    if (playable) rows = rows.filter((row) => row[F.STREAMS] > 0);
    if (favourites)
      rows = rows.filter((row) => state.favourites.has(row[F.ID]));
    if (online) rows = rows.filter((row) => row[F.ONLINE] === 1);
    if (hd) rows = rows.filter((row) => parseInt(row[F.QUALITY], 10) >= 720);
    if (country)
      rows = rows.filter((row) => row[F.COUNTRY].toLowerCase() === country);
    if (category) {
      rows = rows.filter((row) =>
        row[F.CATEGORIES].toLowerCase().split(";").includes(category)
      );
    }
    if (language) {
      rows = rows.filter((row) =>
        row[F.LANGUAGES].toLowerCase().split(";").includes(language)
      );
    }

    if (query) {
      const scored = [];
      for (const row of rows) {
        const haystack = row[F.SEARCH];
        const at = haystack.indexOf(query);
        if (at === -1) continue;
        scored.push([row, at === 0 ? 2 : 1]);
      }
      scored.sort((a, b) => {
        if (a[1] !== b[1]) return b[1] - a[1];
        if (state.sort === "relevance") return b[0][F.SCORE] - a[0][F.SCORE];
        return 0;
      });
      rows = scored.map((entry) => entry[0]);
    }

    if (state.sort === "name") {
      rows = [...rows].sort((a, b) => a[F.NAME].localeCompare(b[F.NAME]));
    } else if (state.sort === "score") {
      rows = [...rows].sort(
        (a, b) => b[F.SCORE] - a[F.SCORE] || a[F.NAME].localeCompare(b[F.NAME])
      );
    } else if (state.sort === "quality") {
      rows = [...rows].sort(
        (a, b) =>
          (parseInt(b[F.QUALITY], 10) || 0) -
            (parseInt(a[F.QUALITY], 10) || 0) || b[F.SCORE] - a[F.SCORE]
      );
    }

    state.filtered = rows;
    state.rendered = 0;
    $("#results").innerHTML = "";
    if (resetScroll) window.scrollTo({ top: 0, behavior: "auto" });

    const label = `${formatNumber(rows.length)} channel${
      rows.length === 1 ? "" : "s"
    }`;
    if ($("#result-count")) {
      $("#result-count").textContent = state.filters.playable
        ? `${label} with a stream`
        : label;
    }
    if ($("#empty")) {
      $("#empty").hidden = rows.length > 0;
    }

    renderChips();
    renderMore();
    writeUrlState();
  }

  function renderChips() {
    const container = $("#active-chips");
    if (!container) return;
    container.innerHTML = "";
    const active = [];

    if (state.filters.country) {
      active.push([
        "country",
        state.countries.get(state.filters.country)?.name ??
          state.filters.country
      ]);
    }
    if (state.filters.category) {
      active.push([
        "category",
        state.categories.get(state.filters.category)?.name ??
          state.filters.category
      ]);
    }
    if (state.filters.language) {
      active.push([
        "language",
        state.languages.get(state.filters.language)?.name ??
          state.filters.language
      ]);
    }
    if (state.filters.playable) active.push(["playable", "Has a stream"]);
    if (state.filters.online) active.push(["online", "Working only"]);
    if (state.filters.hd) active.push(["hd", "HD+"]);
    if (state.filters.favourites) active.push(["favourites", "Favourites"]);

    for (const [key, label] of active) {
      const chip = el("button", "chip", label);
      chip.type = "button";
      chip.addEventListener("click", () => clearFilter(key));
      container.append(chip);
    }

    const count = $("#filter-count");
    if (count) {
      count.textContent = String(active.length);
      count.hidden = active.length === 0;
    }
  }

  function clearFilter(key) {
    if (
      key === "playable" ||
      key === "online" ||
      key === "hd" ||
      key === "favourites"
    ) {
      state.filters[key] = false;
      const checkbox = $(`#filter-${key === "favourites" ? "favorites" : key}`);
      if (checkbox) checkbox.checked = false;
    } else {
      state.filters[key] = "";
      const select = $(`#filter-${key}`);
      if (select) select.value = "";
    }
    applyFilters();
  }

  function resetFilters() {
    state.filters = {
      country: "",
      category: "",
      language: "",
      playable: true,
      online: false,
      hd: false,
      favourites: false
    };
    state.query = "";
    if ($("#search")) $("#search").value = "";
    for (const id of ["country", "category", "language"]) {
      if ($(`#filter-${id}`)) $(`#filter-${id}`).value = "";
    }
    for (const id of ["online", "hd", "favorites"]) {
      if ($(`#filter-${id}`)) $(`#filter-${id}`).checked = false;
    }
    if ($("#filter-playable")) $("#filter-playable").checked = true;
    applyFilters();
  }

  function renderMore() {
    const slice = state.filtered.slice(
      state.rendered,
      state.rendered + state.pageSize
    );
    if (slice.length === 0) return;

    const fragment = document.createDocumentFragment();
    for (const row of slice) fragment.append(renderCard(row));
    $("#results").append(fragment);
    state.rendered += slice.length;
  }

  function renderCard(row) {
    const card = el("button", "view__card");
    card.type = "button";
    card.dataset.id = row[F.ID];
    card.setAttribute("aria-label", `Open ${row[F.NAME]}`);

    const top = el("div", "card__top");

    if (row[F.LOGO]) {
      const logo = el("img", "card__logo");
      logo.src = row[F.LOGO];
      logo.alt = "";
      logo.loading = "lazy";
      logo.decoding = "async";
      logo.addEventListener(
        "error",
        () => logo.replaceWith(fallbackLogo(row[F.NAME])),
        { once: true }
      );
      top.append(logo);
    } else {
      top.append(fallbackLogo(row[F.NAME]));
    }

    const titles = el("div");
    titles.append(el("div", "card__name", row[F.NAME]));

    const country = state.countries.get(row[F.COUNTRY].toLowerCase());
    const subtitle = [
      country ? `${country.flag ?? ""} ${country.name}` : row[F.COUNTRY],
      row[F.CATEGORIES].split(";")[0]
    ]
      .filter(Boolean)
      .join(" · ");
    titles.append(el("div", "card__sub", subtitle));
    top.append(titles);
    card.append(top);

    const tags = el("div", "card__tags");

    if (row[F.STREAMS] === 0) {
      tags.append(el("span", "dot dot--unknown"));
      tags.append(el("span", "tag", "No stream"));
      card.append(tags);
      card.addEventListener("click", () => openChannel(row[F.ID]));
      return card;
    }

    const status = scoreClass(row[F.SCORE], row[F.ONLINE] === 1);
    tags.append(el("span", `dot dot--${status}`));
    tags.append(
      el(
        "span",
        `tag tag--${status === "unknown" ? "" : status}`.trim(),
        row[F.ONLINE] === 1
          ? "Live"
          : row[F.SCORE] > 0
          ? `${Math.round(row[F.SCORE])}%`
          : "Unchecked"
      )
    );
    if (row[F.QUALITY]) {
      tags.append(
        el(
          "span",
          `tag${parseInt(row[F.QUALITY], 10) >= 720 ? " tag--hd" : ""}`,
          row[F.QUALITY]
        )
      );
    }
    if (row[F.STREAMS] > 1)
      tags.append(el("span", "tag", `${row[F.STREAMS]} streams`));
    if (state.favourites.has(row[F.ID])) tags.append(el("span", "tag", "♡"));
    card.append(tags);

    card.addEventListener("click", () => openChannel(row[F.ID]));
    return card;
  }

  function fallbackLogo(name) {
    return el("div", "card__logo card__logo--fallback", initials(name));
  }

  const CORS_PROXIES = [
    (url) => `https://corsproxy.io/?url=${encodeURIComponent(url)}`,
    (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
    (url) =>
      `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`
  ];

  let playbackToken = 0;

  async function playStreamWithCorsFallback(stream, index) {
    const token = ++playbackToken;

    const directOk = await tryPlayCandidate(
      stream.url,
      index,
      token,
      "Connecting…"
    );
    if (directOk || token !== playbackToken) return;

    for (let i = 0; i < CORS_PROXIES.length; i++) {
      if (token !== playbackToken) return;

      const proxiedUrl = CORS_PROXIES[i](stream.url);
      const proxyOk = await tryPlayCandidate(
        proxiedUrl,
        index,
        token,
        `Direct blocked — trying public CORS proxy (${i + 1}/${
          CORS_PROXIES.length
        })…`
      );

      if (proxyOk || token !== playbackToken) return;
    }

    setStatus(
      "This stream could not be played directly or via public CORS proxies. " +
        "It may be geo-restricted, require custom headers, or be offline."
    );
  }

  function tryPlayCandidate(candidateUrl, index, token, statusText) {
    return new Promise((resolve) => {
      if (token !== playbackToken) return resolve(false);
      setStatus(statusText);

      let settled = false;
      const finish = (success) => {
        if (settled) return;
        settled = true;
        resolve(success);
      };

      playStream(candidateUrl, index, {
        onSuccess: () => finish(true),
        onError: () => finish(false)
      });
    });
  }

  async function openChannel(id) {
    if ($("#sidebar")?.classList.contains("is-open")) {
      toggleSidebar(false);
    }

    const panel = $("#player");
    if (!panel) return;
    panel.hidden = false;
    document.body.style.overflow = "hidden";

    $("#player-title").textContent = "Loading…";
    $("#player-sub").textContent = "";
    $("#player-streams").innerHTML = "";
    $("#player-epg").innerHTML = "";
    $("#player-meta").innerHTML = "";

    let channel = state.detailCache.get(id);
    if (!channel) {
      try {
        channel = await getJson(
          `${API}/channels/${encodeURIComponent(id)}.json`
        );
        state.detailCache.set(id, channel);
      } catch {
        $("#player-title").textContent = "Channel unavailable";
        $("#player-sub").textContent =
          "The detail document could not be loaded.";
        return;
      }
    }

    state.current = channel;
    renderPlayerHeader(channel);
    renderStreamList(channel);
    renderEpg(channel);
    renderMeta(channel);

    const best = channel.streams?.[0];
    if (best) playStreamWithCorsFallback(best, 0);
    else setStatus("No stream is currently listed for this channel.");
  }

  function renderPlayerHeader(channel) {
    const logo = $("#player-logo");
    if (logo) {
      if (channel.logo) {
        logo.src = channel.logo;
        logo.hidden = false;
      } else {
        logo.hidden = true;
      }
    }

    $("#player-title").textContent = channel.name;
    const country = state.countries.get((channel.country ?? "").toLowerCase());
    $("#player-sub").textContent = [
      country ? `${country.flag ?? ""} ${country.name}` : channel.country,
      channel.categories?.join(", "),
      channel.stream_count
        ? `${channel.stream_count} stream${
            channel.stream_count === 1 ? "" : "s"
          }`
        : null
    ]
      .filter(Boolean)
      .join(" · ");

    const favourite = state.favourites.has(channel.id);
    const button = $("#player-fav");
    if (button) {
      button.setAttribute("aria-pressed", String(favourite));
      button.onclick = () => {
        if (state.favourites.has(channel.id))
          state.favourites.delete(channel.id);
        else state.favourites.add(channel.id);
        saveFavourites();
        button.setAttribute(
          "aria-pressed",
          String(state.favourites.has(channel.id))
        );
        renderStats();
      };
    }
  }

  function renderStreamList(channel) {
    const container = $("#player-streams");
    container.innerHTML = "";
    if (!channel.streams?.length) return;

    container.append(el("p", "section-title", "Streams"));

    channel.streams.forEach((stream, index) => {
      const button = el("button", "stream-btn");
      button.type = "button";
      const status = scoreClass(
        stream.health?.score ?? 0,
        stream.health?.status === "online"
      );
      button.append(el("span", `dot dot--${status}`));

      const quality = stream.quality ?? "—";
      const label = el(
        "span",
        "stream-btn__label",
        `${quality}${stream.title ? ` · ${stream.title}` : ""}`
      );
      button.append(label);

      if (stream.health?.latency_ms) {
        button.append(el("span", "tag", `${stream.health.latency_ms}ms`));
      }
      if (stream.health?.uptime) {
        button.append(el("span", "tag", `${stream.health.uptime}%`));
      }

      button.addEventListener("click", () =>
        playStreamWithCorsFallback(stream, index)
      );
      container.append(button);
    });
  }

  async function fetchGuideByCountry(countryCode) {
    const code = (countryCode || "int").toLowerCase();
    if (state.epgCache.has(code)) {
      return state.epgCache.get(code);
    }

    let programmes = null;
    try {
      const response = await fetch(`${BASE}/epg/${code}.xml`, {
        cache: "no-cache"
      });
      if (!response.ok) throw new Error("no guide");
      programmes = parseGuide(await response.text());
    } catch {
      programmes = null;
    }

    state.epgCache.set(code, programmes);
    return programmes;
  }

  async function renderEpg(channel) {
    const container = $("#player-epg");
    container.innerHTML = "";
    if (!channel.guides?.length) return;

    const country = (channel.country ?? "int").toLowerCase();
    let programmes = await fetchGuideByCountry(country);
    let list = programmes?.get(channel.id) ?? [];

    if (list.length === 0 && country !== "int") {
      const fallbackProgrammes = await fetchGuideByCountry("int");
      const fallbackList = fallbackProgrammes?.get(channel.id) ?? [];
      if (fallbackList.length > 0) {
        programmes = fallbackProgrammes;
        list = fallbackList;
      }
    }

    const upcoming = list.slice(0, 12);
    if (upcoming.length === 0) return;

    container.append(el("p", "section-title", "What's on"));
    const now = Date.now();

    for (const programme of upcoming) {
      const start = new Date(programme.start).getTime();
      const stop = new Date(programme.stop).getTime();
      const isNow = now >= start && now < stop;

      const item = el("div", `epg-item${isNow ? " epg-item--now" : ""}`);
      item.append(el("span", "epg-item__time", formatTime(programme.start)));
      const body = el("div");
      body.append(el("div", "epg-item__title", programme.title));
      if (programme.desc)
        body.append(el("div", "epg-item__desc", programme.desc));
      item.append(body);
      container.append(item);
    }
  }

  function parseGuide(xml) {
    const document_ = new DOMParser().parseFromString(xml, "text/xml");
    if (document_.querySelector("parsererror")) return null;

    const byChannel = new Map();
    for (const node of document_.querySelectorAll("programme")) {
      const channel = node.getAttribute("channel");
      if (!channel) continue;
      const list = byChannel.get(channel) ?? [];
      list.push({
        start: xmltvDate(node.getAttribute("start")),
        stop: xmltvDate(node.getAttribute("stop")),
        title: node.querySelector("title")?.textContent ?? "",
        desc: node.querySelector("desc")?.textContent ?? ""
      });
      byChannel.set(channel, list);
    }

    const now = Date.now();
    for (const [channel, list] of byChannel) {
      byChannel.set(
        channel,
        list
          .filter((programme) => new Date(programme.stop).getTime() >= now)
          .sort((a, b) => a.start.localeCompare(b.start))
      );
    }
    return byChannel;
  }

  function xmltvDate(value) {
    if (!value) return "";
    const match =
      /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?\s*([+-]\d{4})?/.exec(value);
    if (!match) return "";
    const [, y, mo, d, h, mi, s = "00", offset = "+0000"] = match;
    return `${y}-${mo}-${d}T${h}:${mi}:${s}${offset.slice(0, 3)}:${offset.slice(
      3
    )}`;
  }

  function renderMeta(channel) {
    const list = $("#player-meta");
    list.innerHTML = "";
    const stream = channel.streams?.[0];
    const rows = [
      ["Channel ID", channel.id],
      ["Country", channel.country],
      ["Languages", channel.languages?.join(", ") || "—"],
      ["Categories", channel.categories?.join(", ") || "—"],
      ["Website", channel.website || "—"],
      ["Health score", `${channel.score}/100`],
      ["Codec", stream?.health?.media?.video_codec ?? "—"],
      [
        "Bitrate",
        stream?.health?.media?.bitrate
          ? `${Math.round(stream.health.media.bitrate / 1000)} kbps`
          : "—"
      ],
      [
        "Last checked",
        stream?.health?.checked_at
          ? new Date(stream.health.checked_at).toLocaleString()
          : "—"
      ]
    ];
    for (const [term, description] of rows) {
      list.append(el("dt", null, term), el("dd", null, String(description)));
    }
  }

  function setStatus(message) {
    const overlay = $("#player-status");
    if (!overlay) return;
    overlay.textContent = message ?? "";
    overlay.hidden = !message;
  }

  function playStream(url, index, { onSuccess, onError } = {}) {
    const video = $("#video");
    if (!video) return;
    destroyPlayer();

    document.querySelectorAll(".stream-btn").forEach((button, i) => {
      button.setAttribute("aria-current", String(i === index));
    });

    const onReady = () => {
      setStatus(null);
      onSuccess?.();
    };

    const onFail = (detail) => {
      if (onError) {
        onError(detail);
        return;
      }
      setStatus(
        `This stream could not be played in the browser${
          detail ? ` (${detail})` : ""
        }. ` +
          "It may be geo-restricted, require custom headers, or be offline. " +
          "Try another stream, or open the URL in VLC."
      );
    };

    const isHls = /\.m3u8(\?|$)/i.test(url) || url.includes("m3u8");

    if (isHls && window.Hls?.isSupported()) {
      const hls = new window.Hls({
        lowLatencyMode: true,
        backBufferLength: 30,
        manifestLoadingTimeOut: 10000,
        manifestLoadingMaxRetry: 1
      });
      state.hls = hls;
      hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
        onReady();
        video.play().catch(() => setStatus("Press play to start."));
      });
      hls.on(window.Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        const mixed = location.protocol === "https:" && url.startsWith("http:");
        destroyPlayer();
        onFail(mixed ? "insecure http stream on an https page" : data.details);
      });
      hls.loadSource(url);
      hls.attachMedia(video);
      return;
    }

    video.src = url;
    video.addEventListener("loadedmetadata", onReady, { once: true });
    video.addEventListener("error", () => onFail("playback error"), {
      once: true
    });
    video.play().catch(() => setStatus("Press play to start."));
  }

  function destroyPlayer() {
    const video = $("#video");
    if (state.hls) {
      state.hls.destroy();
      state.hls = null;
    }
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
  }

  function closePlayer() {
    playbackToken++;
    destroyPlayer();
    if ($("#player")) $("#player").hidden = true;
    document.body.style.overflow = "";
    state.current = null;
    setStatus(null);
  }

  function writeUrlState() {
    const params = new URLSearchParams();
    if (state.query) params.set("q", state.query);
    for (const [key, value] of Object.entries(state.filters)) {
      if (key === "playable") continue;
      if (value === true) params.set(key, "1");
      else if (value) params.set(key, value);
    }
    if (!state.filters.playable) params.set("all", "1");
    if (state.sort !== "relevance") params.set("sort", state.sort);
    const next = params.toString();
    history.replaceState(null, "", next ? `?${next}` : location.pathname);
  }

  function readUrlState() {
    const params = new URLSearchParams(location.search);
    state.query = params.get("q") ?? "";
    if ($("#search")) $("#search").value = state.query;

    for (const key of ["country", "category", "language"]) {
      const value = params.get(key);
      if (value) {
        state.filters[key] = value.toLowerCase();
        if ($(`#filter-${key}`))
          $(`#filter-${key}`).value = value.toLowerCase();
      }
    }
    for (const [key, id] of [
      ["online", "online"],
      ["hd", "hd"],
      ["favourites", "favorites"]
    ]) {
      if (params.get(key) === "1") {
        state.filters[key] = true;
        if ($(`#filter-${id}`)) $(`#filter-${id}`).checked = true;
      }
    }
    if (params.get("all") === "1") {
      state.filters.playable = false;
      if ($("#filter-playable")) $("#filter-playable").checked = false;
    }
    const sort = params.get("sort");
    if (sort) {
      state.sort = sort;
      if ($("#sort")) $("#sort").value = sort;
    }
  }

  function debounce(fn, wait) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  }

  function wireEvents() {
    $("#nav-toggle")?.addEventListener("click", () => toggleSidebar());
    $("#sidebar-backdrop")?.addEventListener("click", () =>
      toggleSidebar(false)
    );

    const onSearch = debounce(() => {
      state.query = $("#search").value.trim();
      applyFilters();
    }, 140);
    $("#search")?.addEventListener("input", onSearch);

    for (const key of ["country", "category", "language"]) {
      $(`#filter-${key}`)?.addEventListener("change", (event) => {
        state.filters[key] = event.target.value;
        applyFilters();
      });
    }

    $("#filter-playable")?.addEventListener("change", (event) => {
      state.filters.playable = event.target.checked;
      applyFilters();
    });
    $("#filter-online")?.addEventListener("change", (event) => {
      state.filters.online = event.target.checked;
      applyFilters();
    });
    $("#filter-hd")?.addEventListener("change", (event) => {
      state.filters.hd = event.target.checked;
      applyFilters();
    });
    $("#filter-favorites")?.addEventListener("change", (event) => {
      state.filters.favourites = event.target.checked;
      applyFilters();
    });
    $("#sort")?.addEventListener("change", (event) => {
      state.sort = event.target.value;
      applyFilters();
    });

    $("#filters-reset")?.addEventListener("click", resetFilters);
    $("#empty-reset")?.addEventListener("click", resetFilters);

    for (const node of document.querySelectorAll("[data-close]")) {
      node.addEventListener("click", closePlayer);
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if ($("#player") && !$("#player").hidden) {
          closePlayer();
        } else if ($("#sidebar")?.classList.contains("is-open")) {
          toggleSidebar(false);
        }
      }
      if (event.key === "/" && document.activeElement !== $("#search")) {
        event.preventDefault();
        if ($("#sidebar")?.classList.contains("is-open")) toggleSidebar(false);
        $("#search")?.focus();
        $("#search")?.select();
      }
    });

    const sentinel = $("#sentinel");
    if (sentinel) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) renderMore();
        },
        { rootMargin: "600px" }
      );
      observer.observe(sentinel);
    }
  }

  boot();
})();
