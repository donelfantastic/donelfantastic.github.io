"use strict";
// NAVIGATION MENU JS
let menuIcon = $(".toggle-nav");
let nav = $(".nav");
let navItem = $(".nav__item");
let page = $("html, body");

$("video").prop("muted", true);

$(".bg-video-wrap").click(function () {
  if ($("video").prop("muted")) {
    $("video").prop("muted", false);
  } else {
    $("video").prop("muted", true);
  }
});

menuIcon.click(function () {
  $(this).toggleClass("toggle-nav--open");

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

//SOCIAL PANEL JS
const floating_btn = document.querySelector(".floating-btn");
const close_btn = document.querySelector(".close-btn");
const social_panel_container = document.querySelector(
  ".social-panel-container"
);

floating_btn.addEventListener("click", () => {
  social_panel_container.classList.toggle("visible");
});

close_btn.addEventListener("click", () => {
  social_panel_container.classList.remove("visible");
});

// YT PLAYLIST JS
/***************************************
 * #### ycp.js v8.0 ####
 * Coded by Ican Bachors 2014.
 * https://github.com/bachors/ycp.js
 * Updated Automatic next-video playback by Donelfantastic.
 ***************************************/
const apikey = atob("QUl6YVN5QllvME5qdWs3Smw3bWlUMmNZUG9ud29LeUtVUFU5TlV3");
const ids = ["#nK", "#dH", "#dM"];
ids.forEach((ids) => {
  ycp(ids, { apikey: apikey, playlist: 10, autoplay: true, related: true });
});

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
    ycpIframeApiCallbacks.splice(0).forEach((callback) => callback());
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

    if (channel.substring(0, 2) === "PL" || channel.substring(0, 2) === "UU") {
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

        const uploads = result.items[0].contentDetails.relatedPlaylists.uploads;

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

// SLIDE MEDIA JS
const frame = document.getElementById("frame");
const track = document.getElementById("track");
const dotsContainer = document.getElementById("dots");
const slides = Array.from(track.children);
const muteButtons = document.querySelectorAll(".mute-video");

// Clean SVG icons for Muted and Unmuted states
const mutedIconSVG = `
      <svg xmlns="http://www.w3.org/2000/svg" xml:space="preserve" viewBox="0 0 512 512"><path d="M32.78 5.62c-7.5-7.5-19.65-7.5-27.15 0s-7.5 19.66 0 27.15l107.98 107.99H57.6c-31.81 0-57.6 25.79-57.6 57.6v115.15c0 31.81 25.79 57.6 57.6 57.6h94.2c4.7 0 9.24 1.72 12.76 4.85L279.54 478.2c20.64 18.35 53.26 3.7 53.26-23.91v-94.33l146.42 146.42c7.5 7.5 19.66 7.5 27.15 0 7.5-7.5 7.5-19.66 0-27.15zm354.83 300.54 29.13 29.13c11.82-23.92 18.46-50.86 18.46-79.29 0-30.8-7.79-59.84-21.51-85.2-5.05-9.32-16.7-12.79-26.02-7.74-9.33 5.05-12.79 16.7-7.75 26.03 10.76 19.88 16.89 42.66 16.89 66.92-.01 17.68-3.26 34.58-9.2 50.15m57.52 57.52 27.99 27.99C497.76 352.33 512 305.81 512 256c0-56.99-18.64-109.68-50.16-152.23-6.31-8.52-18.34-10.31-26.86-4s-10.31 18.33-4 26.86c26.78 36.16 42.62 80.89 42.62 129.37 0 39.19-10.35 75.93-28.47 107.68M192.51 111.05 332.8 251.34V57.6c0-27.61-32.63-42.26-53.26-23.91z" style="fill:#ffffff"/></svg>

`;

const unmutedIconSVG = `
      <svg xmlns="http://www.w3.org/2000/svg" xml:space="preserve" viewBox="0 0 512 512"><path d="M332.8 57.66v396.69c0 27.61-32.63 42.26-53.26 23.91L164.55 376.02a19.16 19.16 0 0 0-12.76-4.85H57.6c-31.81 0-57.6-25.79-57.6-57.6V198.42c0-31.81 25.79-57.6 57.6-57.6h94.2c4.7 0 9.24-1.73 12.76-4.85L279.54 33.74c20.63-18.35 53.26-3.7 53.26 23.92m102.19 42.17c8.52-6.31 20.54-4.52 26.86 4C493.36 146.38 512 199.07 512 256.06s-18.64 109.68-50.16 152.23c-6.31 8.52-18.34 10.31-26.86 4s-10.31-18.33-4-26.86c26.78-36.16 42.62-80.89 42.62-129.37s-15.83-93.21-42.62-129.37c-6.31-8.53-4.52-20.55 4.01-26.86m-47.33 63.28c9.32-5.05 20.98-1.58 26.02 7.74 13.73 25.36 21.51 54.4 21.51 85.2s-7.79 59.84-21.51 85.2c-5.05 9.32-16.7 12.79-26.02 7.74-9.33-5.05-12.8-16.7-7.75-26.02 10.76-19.89 16.89-42.66 16.89-66.92s-6.12-47.04-16.89-66.92c-5.04-9.32-1.58-20.97 7.75-26.02" style="fill:#ffffff"/></svg>`;

let currentIndex = 0;
let isDragging = false;
let startX = 0;
let currentTranslate = 0;
let prevTranslate = 0;
let isMuted = true;

// Auto-generate indicator dots matching total slides
slides.forEach((_, index) => {
  const dot = document.createElement("span");
  dot.classList.add("dot");
  if (index === 0) dot.classList.add("active");
  dotsContainer.appendChild(dot);
});

const dots = Array.from(dotsContainer.children);

function getPositionX(event) {
  return event.type.includes("mouse") ? event.pageX : event.touches[0].clientX;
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
  const maxTranslate = 0; // Left boundary (Slide 1)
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

// Sync mute state and icons across all video slides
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

// Attach click listeners to every video's mute button
muteButtons.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    isMuted = !isMuted;
    syncAllVideosMuteState();
  });
});

// Touch Events (Mobile / Tablet)
frame.addEventListener("touchstart", touchStart, { passive: true });
frame.addEventListener("touchmove", touchMove, { passive: true });
frame.addEventListener("touchend", touchEnd);

// Mouse Events (Desktop drag)
frame.addEventListener("mousedown", touchStart);
frame.addEventListener("mousemove", touchMove);
frame.addEventListener("mouseup", touchEnd);
frame.addEventListener("mouseleave", () => {
  if (isDragging) touchEnd();
});

// Recalculate slide alignment on resize
window.addEventListener("resize", () => {
  track.style.transition = "none";
  const slideWidth = frame.offsetWidth;
  prevTranslate = currentIndex * -slideWidth;
  currentTranslate = prevTranslate;
  track.style.transform = `translateX(${prevTranslate}px)`;
});

// Set initial muted icon state on page load
syncAllVideosMuteState();
