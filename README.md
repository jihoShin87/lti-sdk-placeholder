# lti-sdk-placeholder

A stand-in Messenger SDK script for LTI sign-in tests. It defines
`window.DelightMessenger.startWithSsoCompletion`, exchanges the one-time
completion code at the same origin's `/auth/v1/sso/session_tokens`, and shows
only the resulting `user_uid`. It does not keep or display the session token.
