# Secure Connect & Communication Platform (Lab 4)

Stack: Node.js, Express, JWT, bcrypt, dotenv, Socket.IO, MongoDB (mongoose).

## Run
1. Start MongoDB locally 
2. `npm install express jsonwebtoken bcrypt dotenv socket.io mongoose`
3. Edit `.env` (set a real `JWT_SECRET`).
4. `node server.js`  -> http://localhost:5000

## API
| Method | Route | Auth | Notes |
|---|---|---|---|
| POST | /api/auth/signup | - | username, email, password -> 201 |
| POST | /api/auth/login | - | returns token + sets `token` cookie |
| POST | /api/auth/logout | - | clears cookie |
| GET | /api/auth/profile | JWT | current user |
| POST/GET | /api/notes | JWT | create / list own notes |
| GET/PUT/DELETE | /api/notes/:id | JWT | owner (or admin) only |
| GET | /api/admin/users | JWT + admin | RBAC demo |

Token: send as cookie `token=<jwt>` (Postman does this automatically after login) or `Authorization: Bearer <jwt>`.

## Chat
Open http://localhost:5000 in two tabs, log in as two users, and chat. Server console logs the activity.

## Events (EventEmitter)
`user:signup`, `user:login`, `note:created`, `note:deleted`, `chat:message` (see `events/listeners.js`).
