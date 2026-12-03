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
