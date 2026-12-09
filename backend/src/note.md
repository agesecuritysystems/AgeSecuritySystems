## 1. better auth endpoints 

```
Method	Endpoint	Purpose
POST	/sign-up/email	Register a user
POST	/sign-in/email	Login with email/password
POST	/sign-in/social	Start Google login
GET	/callback/google	Google OAuth callback
POST	/sign-out	Logout
GET	/get-session	Get current session
POST	/get-session	Get session using POST
POST	/request-password-reset	Request password reset
POST	/reset-password	Reset password
POST	/change-password	Change password
GET	/list-sessions	List active sessions
POST	/revoke-session	Revoke a session
POST	/revoke-sessions	Revoke all sessions

These are endpoint paths relative to your /api/auth base path. Some endpoints are available even if you haven't configured their associated email workflows.
```

