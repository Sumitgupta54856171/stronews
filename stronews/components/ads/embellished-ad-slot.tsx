import BannerFrame from "./banner-frame";

const creativeWidth = 300;
const creativeHeight = 250;
const scriptUrl =
  "https://embellishedcoffee.com/bfXhVUs.dmGPlp0PY/WNcp/Seamz9/u-ZSU/ldkGP/TycE2/O/DwUf5RM/Dzkqt/NYzZYv4DN/TmkDxpMLwB";

const adDocument = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Advertisement</title>
  <style>
    body { margin: 0; overflow: hidden; }
    iframe { display: block; border: 0; }
  </style>
</head>
<body>
  <div id="banner">
    <script data-cfasync="false">
      (function (settings) {
        var script = document.createElement("script");
        var current = document.currentScript;
        script.settings = settings;
        script.src = "${scriptUrl}";
        script.async = true;
        script.referrerPolicy = "no-referrer-when-downgrade";
        current.parentNode.insertBefore(script, current);
      })({ appendTo: "#banner", fullscreen: false });
    </script>
  </div>
</body>
</html>`;

export default function EmbellishedAdSlot() {
  return (
    <BannerFrame
      width={creativeWidth}
      height={creativeHeight}
      adDocument={adDocument}
      placement="home-below-lead"
    />
  );
}
