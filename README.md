# Room Chat

Join a named room, load its message history and exchange messages between browser sessions.

**React · Express · Socket.IO · MongoDB**

## How it works

The React client emits a room selection and listens for history and message events. The server connects to MongoDB and provides authentication and messaging routes.

## Run locally

Use Node.js 22 with npm. Set `MONGO_URI` and a private `JWT_SECRET` in `server/.env`. The client expects its API and socket server at `http://localhost:5000`. Start each process in its own terminal.

```powershell
cd server
npm ci
npm start
```

In a second terminal, start at the repository root.

```powershell
cd client
npm ci
npm start
```

## What to check

Open the app in two sessions and enter the same room name. A message sent in one should appear in the other. The UI test uses a mocked socket and user response.

## Verification

Run from the project root.

```powershell
cd client
npm test -- --watchAll=false --runInBand
npm run build
```

## Scope and limitations

Some server controller files are empty. Verify authentication, access to room history and database persistence before exposing this service.
