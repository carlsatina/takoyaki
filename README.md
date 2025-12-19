## Takoyaki

Takoyaki is split into two git submodules:
- `backend` → `git@github.com:carlsatina/takoyaki-api.git`
- `frontend` → `git@github.com:carlsatina/takoyaki-ui.git`

### Requirements
Install:
- `postgresql`
- `nodejs`
- `vue-cli`

### Repository layout
- `backend/` (git submodule) — Node/Express API with Prisma
- `frontend/` (git submodule) — Vue client (web + capacitor)

### Getting the code with submodules
- Fresh clone: `git clone <takoyaki-repo-url> --recurse-submodules && cd takoyaki`
- Existing clone: `git submodule update --init --recursive`
- Pull latest from root + submodules: `git pull --recurse-submodules && git submodule update --init --recursive`
- Move a submodule to its latest remote commit (when needed): `git submodule update --remote backend frontend`
- When you change code inside a submodule, commit/push from that submodule repo, then commit the new submodule pointer in this root repo.

### Backend
From `backend/`:
```
npm install
```
Prisma (run after installing deps and configuring env):
```
npx prisma migrate dev
npx prisma db push
npx prisma generate
```

### Frontend
From `frontend/`:
```
npm install
npm run serve
```

### Environment variables
Create a `.env` in each directory (`backend`, `backend/prisma`, and `frontend`).

`backend/.env`
```
PORT=9000
ACCESS_TOKEN_SECRET="xxxxx"
API_DOC_URL='http://localhost'
```

`backend/prisma/.env`
```
DATABASE_URL="postgresql://<user>:<password>@<host>:<port>/<dbname>"
```

`frontend/.env`
```
VUE_APP_BACKEND_API=http://localhost:9000

VUE_APP_FACEBOOK_ID=301496872638701
VUE_APP_FACEBOOK_SECRET=df7f981cd3796d2fe206e749e1a047cd

VUE_APP_GOOGLE_CLIENT_ID=1030438905076-4pgaqbi73u4sarm2c9o365g39s39tknm.apps.googleusercontent.com
VUE_APP_GOOGLE_CLIENT_ID_ANDROID=1030438905076-karhs0snjpfemb3o08bkkerndmtn719m.apps.googleusercontent.com
VUE_APP_GOOGE_CLIENT_SECRET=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
```

### Deployment
`frontend`: copy the built `dist` to `/var/www/html/takoyaki/frontend/`.  
`backend`: update `/var/www/html/takoyaki/backend` and restart pm2:
```
pm2 status
pm2 restart <id>
```

### Capacitor
After building frontend and backend for production:
```
npx cap sync <ios or android>
npx cap copy <ios or android>
npx cap run <ios or android>
```
