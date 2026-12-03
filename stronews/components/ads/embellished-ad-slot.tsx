import BannerFrame from "./banner-frame";

const scriptUrl =
  "https://embellishedcoffee.com/byXJVos.d/Golg0/YPW/cW/Ne-mL9uuvZSUvlCk/PGTscC2hOdDiUc5gM/DAk-tTNNz/YQ4VNCTQkDxiMAwY";

const adDocument = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="media-src 'none'; object-src 'none'">
  <title>Advertisement</title>
</head>
<body style="margin:0;overflow:hidden">
  <script data-cfasync="false">
    (function (settings) {
      var script = document.createElement("script");
      var current = document.currentScript || document.scripts[document.scripts.length - 1];
      script.settings = settings;
      script.src = "${scriptUrl}";
      script.async = true;
      script.referrerPolicy = "no-referrer-when-downgrade";
      current.parentNode.insertBefore(script, current);
    })({});
  </script>
</body>
</html>`;

export default function EmbellishedAdSlot() {
  return (
    <BannerFrame
      width={300}
      height={250}
      adDocument={adDocument}
      placement="home-below-lead"
    />
  );
}
