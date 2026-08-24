# OTP Admin Login — Setup Steps

## 1. Files ah unga GitHub repo la add pannunga

Unga repo (`rajasree-portfolio`) la idha add pannunga:

```
rajasree-portfolio/
├── rajasree_portfolio.html      (already irukku)
├── netlify.toml                  (NEW — inga irundhu copy pannunga)
└── netlify/
    └── functions/
        ├── send-otp.js            (NEW)
        └── verify-otp.js          (NEW)
```

GitHub website la neraya "Add file → Upload files" click pannitu, indha folder
structure ah maintain panni upload pannunga.

## 2. HTML file la password code ah replace pannunga

`rajasree_portfolio.html` file ah GitHub la edit pannunga (pencil icon):

- Old `pwdModal` HTML ah `frontend-replacement-snippet.html` la irukra
  HTML part vachu replace pannunga
- Old `<script>` la irukra `PWD_SALT`, `PWD_HASH`, `checkPwd()`,
  `openPwdModal()`, `lockAdmin()` ellam DELETE pannitu, snippet file la
  irukra `<script>` part vachu replace pannunga

Commit pannunga.

## 3. Netlify la Environment Variables set pannunga

Netlify dashboard → unga site → **Site configuration → Environment variables**
→ "Add a variable" → idha 3-ah add pannunga:

| Key | Value |
|---|---|
| `RESEND_API_KEY` | Resend la copy pannina API key (re_xxxx...) |
| `ADMIN_EMAIL` | Neenga OTP receive panna venum-na unga email address |
| `OTP_SECRET` | Edhavadhu random long string (example: `xk29Fjq8LpZ3mNv7QwT4sR6yUeH1cVbA`) — idhu neenga edhachum type pannunga, password illa, just oru random secret |

`SENDER_EMAIL` optional — set pannalana `onboarding@resend.dev` default ah
use aagum.

## 4. Redeploy pannunga

Environment variables add pannadhum, Netlify **Deploys → Trigger deploy →
Deploy site** click pannunga (puthu env vars effect aaga fresh deploy venum).

## 5. Test pannunga

1. Site open pannunga → "Admin" click pannunga
2. "Send Code to Email" click pannunga
3. Unga email (ADMIN_EMAIL) check pannunga — 6-digit code varum
4. Adha type pannitu Unlock click pannunga

---

## Idhu eppadi secure aaguthu

- Password engayume illa — so guess pannurathukku edhuvum illa
- OTP unga email ku mattum poguthu — access unga inbox mattum irundha dhaan
- Code 5 nimisham la expire aagum
- Server secret (`OTP_SECRET`) browser ku eppovume anuppa maatom — so
  DevTools la paathaalum edhuvum kandupudika mudiyaadhu
- Idhu **stateless** design — database/storage venaam, adhunaala Netlify
  free tier la nalla vela seiyum
