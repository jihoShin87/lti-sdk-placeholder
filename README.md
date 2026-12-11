# lti-sdk-placeholder

A stand-in Messenger SDK script for LTI sign-in tests. It defines
`window.DelightMessenger.startWithSsoCompletion`, exchanges the one-time
completion code at the same origin's `/auth/v1/sso/session_tokens`, and lists
what the launch and the session response carried: the launch options, the
HTTP status and latency, `user_uid`, `expires_ts`, the `sso` block, and the
session token's JWT header and claims. The session token itself is masked and
the completion code is never shown; nothing is stored or logged.
