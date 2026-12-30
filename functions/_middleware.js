// Travelpayouts Drive (project t=628705), approved by Amit 2026-12-30.
// Injected into <head> of every HTML page from this single place because the
// static site has no shared head template. To remove: revert the commit that
// added this file (and the _routes.json / _headers changes in it).
const DRIVE_SCRIPT = `<script nowprocket data-noptimize="1" data-cfasync="false" data-wpfc-render="false" seraph-accel-crit="1" data-no-defer="1" data-cmp-ab="2">
    (function () {
        var script = document.createElement("script");
        script.async = 1;
        script.setAttribute("data-cmp-ab","2");
        script.src = 'https://emrld.ltd/NjI4NzA1.js?t=628705';
        document.head.appendChild(script);
    })();
</script>`;

export async function onRequest(context) {
  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) {
    return response;
  }
  return new HTMLRewriter()
    .on("head", {
      element(element) {
        element.prepend(DRIVE_SCRIPT, { html: true });
      },
    })
    .transform(response);
}
