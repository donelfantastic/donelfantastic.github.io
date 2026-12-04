//NAVIGATION MENU JS
let menuIcon = $(".toggle-nav");
let nav = $(".nav");
let navItem = $(".nav__item");

$("video").prop('muted', true);

  $(".bg-video-wrap").click( function (){
    if( $("video").prop('muted') ) {
          $("video").prop('muted', false);
    } else {
      $("video").prop('muted', true);
    }
  });

menuIcon.click(function () {
  $(this).toggleClass("toggle-nav--open");

  if (nav.hasClass("nav--open")) {
    navItem.removeClass("nav__item--open");

    setTimeout(function () {
      nav.removeClass("nav--open");
    }, 550);
  } else {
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
