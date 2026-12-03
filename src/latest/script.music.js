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

/***************************************
* #### ycp.js v8.0 ####
* Coded by Ican Bachors 2014.
* https://github.com/bachors/ycp.js
* Updates will be posted to this site.
***************************************/
const apikey = "AIzaSyDP4jj5m879TbJlaP4HFdshQg8oFkJnJME";
const ids = ["#nK", "#dH", "#dM"];
ids.forEach(ids => {
			ycp(ids, { apikey: apikey, playlist: 6, autoplay: true, related: true });
  });

function ycp(selector, j) {
    const n = { playlist: 10, autoplay: false, related: false };
    j.playlist = j.playlist ?? n.playlist;
    j.autoplay = j.autoplay ?? n.autoplay;
    j.related  = j.related  ?? n.related;

    const els = selector.startsWith('#')
        ? [document.querySelector(selector)]
        : [...document.querySelectorAll(selector)];

    els.forEach((el, i) => {
        const b = el.id ? `#${el.id}` : `.${el.className.split(' ')[0]}`;
        const title   = el.dataset.ycp_title   || 'YCP.js';
        const channel = el.dataset.ycp_channel;
        el.innerHTML  = `<div class="ycp"><div class="belah ycp_vid_play" title="Play video"></div><div class="belah" id="ycp_youtube_channels${i}"></div></div>`;

        if (channel.substring(0, 2) === 'PL' || channel.substring(0, 2) === 'UU') {
            ycp_list(title, channel, '', i, b);
        } else {
            const d = channel.substring(0, 2) === 'UC' ? 'id' : 'forUsername';
            ycp_play(title, channel, d, i, b);
        }
    });

    function get(url) {
        return fetch(url).then(r => r.json());
    }

    function ycp_play(g, c, d, e, f) {
        get(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails&${d}=${c}&key=${j.apikey}`)
            .then(a => {
                const b = a.items[0].contentDetails.relatedPlaylists.uploads;
                ycp_list(g, b, '', e, f);
            });
    }

    function ycp_list(h, f, g, k, l) {
        get(`https://www.googleapis.com/youtube/v3/playlistItems?part=status,snippet&maxResults=${j.playlist}&playlistId=${f}&key=${j.apikey}&pageToken=${g}`)
            .then(c => {
                let d = '<div class="luhur">';
                d += `<div class="title">${h}</div>`;
                d += '<span class="tombol vid-prev" title="Previous videos">Prev</span> ';
                d += '<span class="tombol vid-next" title="Next videos">Next</span><span class="about" title="ycp.js" style="display:none;"><a href="https://github.com/bachors/ycp.js" target="_BLANK">❤︎</a></span></div><div class="handap">';
                c.items.forEach((item, i) => {
                    if (item.status.privacyStatus === 'public') {
                        const b = item.snippet.resourceId.videoId;
                        ycp_part(b, i, k, l);
                        d += `<div class="play" data-vvv="${b}" data-img="${item.snippet.thumbnails.high.url}" title="${item.snippet.title}"><div class="thumb"><img src="${item.snippet.thumbnails.default.url}" alt=" "><span class="tm${i}"></span></div>`;
                        d += `<div class="meta"><div class="title">${item.snippet.title}</div><span class="mute by${i}"></span><span class="mute"><span class="views${i}"></span> • <span class="date${i}"></span></span></div></div>`;
                    }
                });
                d += '</div>';

                const container = document.querySelector(`${l} .ycp div#ycp_youtube_channels${k}`);
                container.innerHTML = d;

                const vidPlay = document.querySelectorAll(`${l} .ycp div.ycp_vid_play`)[k];

                function setPlayer(videoId, imgUrl) {
                    if (!j.autoplay) {
                        vidPlay.innerHTML = '<a href="#"></a>';
                        vidPlay.style.cssText = `background:url(${imgUrl}) no-repeat center/cover`;
                    } else {
                        vidPlay.innerHTML = `<iframe src="//www.youtube.com/embed/${videoId}?rel=${j.related ? 1 : 0}&amp;autoplay=1" allowfullscreen="" frameborder="0" class="bingkay"></iframe>`;
                    }
                }

                if (!c.prevPageToken) {
                    const firstPlay = container.querySelector('div.play');
                    setPlayer(firstPlay.dataset.vvv, firstPlay.dataset.img);
                    container.querySelectorAll('div').forEach(el => el.classList.remove('vid-active'));
                    container.querySelectorAll('div.play')[0].classList.add('vid-active');
                } else {
                    container.querySelector('span.vid-prev').addEventListener('click', e => {
                        e.preventDefault();
                        ycp_list(h, f, c.prevPageToken, k, l);
                    });
                }

                container.querySelector('span.vid-next').addEventListener('click', e => {
                    e.preventDefault();
                    ycp_list(h, f, c.nextPageToken, k, l);
                });

                container.querySelectorAll('div.play').forEach(el => {
                    el.addEventListener('click', e => {
                        e.preventDefault();
                        container.querySelectorAll('div').forEach(d => d.classList.remove('vid-active'));
                        el.classList.add('vid-active');
                        setPlayer(el.dataset.vvv, el.dataset.img);
                    });
                });

                vidPlay.addEventListener('click', e => {
                    e.preventDefault();
                    const active = container.querySelector('div.play.vid-active');
                    vidPlay.innerHTML = `<iframe src="//www.youtube.com/embed/${active.dataset.vvv}?rel=${j.related ? 1 : 0}&amp;autoplay=1" allowfullscreen="" frameborder="0" class="bingkay"></iframe>`;
                });
            });
    }

    function ycp_part(c, i, d, e) {
        get(`https://www.googleapis.com/youtube/v3/videos?id=${c}&key=${j.apikey}&part=contentDetails,snippet,statistics`)
            .then(a => {
                const b = a.items[0].contentDetails.duration;
                let menit, detik;
                if (b.includes('M')) {
                    const parts = b.split('M');
                    menit = parts[0].replace('PT', '');
                    detik = parts[1] ? parts[1].replace('S', '') : '00';
                } else {
                    menit = '00';
                    detik = b.split('PT')[1].replace('S', '');
                }
                detik = detik.length > 1 ? detik : `0${detik}`;
                const sel = `${e} .ycp div#ycp_youtube_channels${d}`;
                document.querySelector(`${sel} span.tm${i}`).innerHTML    = `${menit}:${detik}`;
                document.querySelector(`${sel} span.by${i}`).innerHTML    = `by ${a.items[0].snippet.channelTitle}`;
                document.querySelector(`${sel} span.views${i}`).innerHTML = `${addCommas(a.items[0].statistics.viewCount)} views`;
                document.querySelector(`${sel} span.date${i}`).innerHTML  = _timeSince(new Date(a.items[0].snippet.publishedAt).getTime());
            });
    }

    function _timeSince(a) {
        const s = Math.floor((Date.now() - a) / 1000);
        let i;
        if ((i = Math.floor(s / 31536000)) > 1) return `${i} years ago`;
        if ((i = Math.floor(s / 2592000))  > 1) return `${i} months ago`;
        if ((i = Math.floor(s / 86400))    > 1) return `${i} days ago`;
        if ((i = Math.floor(s / 3600))     > 1) return `${i} hours ago`;
        if ((i = Math.floor(s / 60))       > 1) return `${i} minutes ago`;
        return `${Math.floor(s)} seconds ago`;
    }

    function addCommas(a) {
        return String(a).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
}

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

//TVJSON JS
window.addEventListener("load", function () {
  var cukuRukuk = "//donelfantastic.github.io/webiptv/api/static/web/v2/db-02.json";
  var o = $("#display-number");
  var p = $("#display-resources");
  p.html(
    "<center><p>Loading TV Channels Please wait...</p><br/><div id='loading'></div></center>"
  );

  $.ajax({
    type: "GET",
    url: cukuRukuk, 
    success: function (a) {
      var b = 0;
      var output = "";
      output +=
        "<br><table id='myTable' class='display' style='background:#001f61;font-size:12px;'><thead><tr><th class='th-sm'>LOGO CHANNEL</th><th class='th-sm'>NAME CHANNEL</th><th class='th-sm' style='display:none;'>Category</th><th class='th-sm'>LIVE CHANNEL</th></thead><tbody>";
      var i, j, k, l;
      for (i in a) {
        for (j in a[i].categories) {
          var d = a[i].categories;
          var e = a[i].categories[j].name;
        }
        for (k in a[i].country) {
          var f = a[i].country;
          var g = a[i].country[k].code;
        }
        for (l in a[i].languages) {
          var h = a[i].languages;
          var m = a[i].languages[l].code;
        }
        if (
          d !== "XXX" &&
          d !== "Religious" &&
          f !== "Israel" &&
          f !== "China" &&
          f !== "India" &&
          f !== "Iran"
        ) {
          b++;

          var DoryHarsa = "./mn/embed/cloppr/?live&url=";
          //var NellaKharisma = "./mn/embed/cloppr/?live&url=";
          var deviceId = "deviceId=YzM0NDA0MTItMGYyMC0zNGQ0LTliMjMtNDY4MjE1ZjA5NmZj";   
          //output += "<tr><td><center><img width='64' src='" + a[i].logo + "'/></center></td><td>" + a[i].name + "</td><td style='display:none;'>" + d + "</td><td><center><a class='open-video' style='text-decoration:none;' href='" + Dory + a[i].url + "?" + deviceId + "'><img src='//donelfantastic.github.io/assets/watchnow3.png' style='width:48px;height:auto;'/></a></center></td></tr>";
          output += "<tr><td><center><img width='64' src='" + a[i].logo + "'/></center></td><td>" + a[i].name + "</td><td style='display:none;'>" + d + "</td><td><center><button class='btn'><a class='open-video' style='text-decoration:none;' href='" + DoryHarsa + a[i].url + "?" + deviceId + "'>WATCH NOW</a></button></center></td></tr>";
        }
      }
      output += "</tbody></table>";

      $(document).ready(function () {
        $(".video-popup").hide();
        $(document).on("click", ".open-video", function (e) {
          e.preventDefault();
          $(".video-popup").fadeIn();
          $("#iframeHolder").attr("src", $(this).attr("href"));
        });

        $(".close-video").click(function (e) {
          e.preventDefault();
          $("#iframeHolder").attr("src", "");
          $(".video-popup").fadeOut();
        });
      });
      
      p.html(output);
      $("table").addClass("table");
      $("#myTable").DataTable();
    }
  });
});
