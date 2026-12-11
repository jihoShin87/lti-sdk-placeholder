(() => {
  "use strict";

  // A stand-in for the Messenger SDK: it exchanges the one-time completion code and shows what the
  // launch and the session response carried. The session token is masked; only its JWT claims are shown.
  const scriptSrc = document.currentScript ? document.currentScript.src : "(unknown)";

  const text = (value) => (value === undefined || value === null || value === "" ? "(none)" : String(value));

  const time = (ms) =>
    typeof ms === "number" && Number.isFinite(ms) ? `${new Date(ms).toISOString()} (${ms})` : text(ms);

  const mask = (token) =>
    typeof token === "string" && token.length >= 24
      ? `${token.slice(0, 10)}…${token.slice(-6)} (${token.length} chars, masked)`
      : "(hidden)";

  function jwt(token) {
    try {
      const [header, payload] = token
        .split(".")
        .slice(0, 2)
        .map((part) => {
          const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
          const bytes = Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")), (c) =>
            c.charCodeAt(0),
          );
          return JSON.parse(new TextDecoder().decode(bytes));
        });
      return { header, payload };
    } catch {
      return null;
    }
  }

  function show(title, lines) {
    const status = document.getElementById("m");
    if (status) status.textContent = title;
    const details = document.createElement("pre");
    details.style.cssText =
      "font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap;word-break:break-all;" +
      "background:#f6f8fa;border:1px solid #d0d7de;border-radius:6px;padding:12px;margin-top:12px";
    details.textContent = lines.map(([key, value]) => `${key.padEnd(22)} ${text(value)}`).join("\n");
    if (status) status.after(details);
    else document.body.append(details);
  }

  async function startWithSsoCompletion(options) {
    const { appId, loginId, completionCode, layout } = options || {};
    const provider = location.pathname.match(/\/providers\/([^/]+)\//);
    const lines = [
      ["script", scriptSrc],
      ["page", location.origin + location.pathname],
      ["app_id", appId],
      ["provider_id (page URL)", provider ? decodeURIComponent(provider[1]) : null],
      ["layout", layout],
      ["login_id", loginId],
      ["completion_code", typeof completionCode === "string" ? `(${completionCode.length} chars, not shown)` : null],
      ["option keys", Object.keys(options || {}).join(", ")],
    ];

    const started = performance.now();
    let response;
    try {
      response = await fetch("/auth/v1/sso/session_tokens", {
        method: "POST",
        mode: "same-origin",
        redirect: "error",
        headers: { "Content-Type": "application/json", "App-Id": appId },
        body: JSON.stringify({ login_id: loginId, completion_code: completionCode }),
      });
    } catch (error) {
      lines.push(["session_tokens", `request failed: ${error}`]);
      show("SDK placeholder: Canvas launch verified. Session issuance could not be completed.", lines);
      return;
    }
    lines.push(["session_tokens", `HTTP ${response.status} in ${Math.round(performance.now() - started)} ms`]);

    const raw = await response.text().catch(() => "");
    let body = null;
    try {
      body = JSON.parse(raw);
    } catch {
      body = null;
    }
    if (response.status !== 201 || body === null || typeof body !== "object") {
      lines.push(["response body", raw.slice(0, 1000)]);
      show(`SDK placeholder: Canvas launch verified. Session issuance returned HTTP ${response.status}.`, lines);
      return;
    }

    const { user_uid: userUid, session_token: sessionToken, expires_ts: expiresTs, sso } = body;
    lines.push(
      ["user_uid", userUid],
      ["session_token", mask(sessionToken)],
      ["expires_ts", time(expiresTs)],
      ["sso.provider_id", sso && sso.provider_id],
      ["sso.authenticated_ts", time(sso && sso.authenticated_ts)],
      ["sso.attributes", JSON.stringify(sso ? sso.attributes : null)],
      ["response keys", Object.keys(body).join(", ")],
    );
    const decoded = typeof sessionToken === "string" ? jwt(sessionToken) : null;
    if (decoded) {
      lines.push(["token header", JSON.stringify(decoded.header)], ["token claims", JSON.stringify(decoded.payload)]);
    }
    lines.push(["browser time (UTC)", new Date().toISOString()], ["user agent", navigator.userAgent]);

    if (typeof userUid !== "string" || !userUid || typeof sessionToken !== "string" || !sessionToken) {
      show("SDK placeholder: Canvas launch verified. Session response is incomplete.", lines);
      return;
    }
    show(`SDK placeholder: Canvas sign-in succeeded. Session issued for user_uid ${userUid}.`, lines);
  }

  window.DelightMessenger = { startWithSsoCompletion };
})();
