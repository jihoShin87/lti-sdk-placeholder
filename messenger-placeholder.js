(() => {
  "use strict";

  async function startWithSsoCompletion({ appId, loginId, completionCode }) {
    const status = document.getElementById("m");
    try {
      const response = await fetch("/auth/v1/sso/session_tokens", {
        method: "POST",
        mode: "same-origin",
        redirect: "error",
        headers: { "Content-Type": "application/json", "App-Id": appId },
        body: JSON.stringify({ login_id: loginId, completion_code: completionCode }),
      });
      if (response.status !== 201) {
        status.textContent = `SDK placeholder: Canvas launch verified. Session issuance returned HTTP ${response.status}.`;
        return;
      }

      const { user_uid: userUid, session_token: sessionToken } = await response.json();
      if (typeof userUid !== "string" || !userUid || typeof sessionToken !== "string" || !sessionToken) {
        status.textContent = "SDK placeholder: Canvas launch verified. Session response is incomplete.";
        return;
      }
      status.textContent = `SDK placeholder: Canvas sign-in succeeded. Session issued for user_uid ${userUid}.`;
    } catch {
      status.textContent = "SDK placeholder: Canvas launch verified. Session issuance could not be completed.";
    }
  }

  window.DelightMessenger = { startWithSsoCompletion };
})();
