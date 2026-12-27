# Room Chat

Authenticated users can join named public rooms. A room name is not a password. The server checks the session at connection, takes the name from the user record and returns up to 50 recent messages. Changing rooms removes the previous subscription.

## Run locally

Use Node 22 and local MongoDB. In server run npm ci and node --test rooms.test.js. Provide MONGO_URI and JWT_SECRET privately, then run npm start. Create a fictional test account with POST /api/auth/register using name, email and password. In client run npm ci and npm start. Sign in and enter a room such as study-group.

The room test uses simulated sockets and storage. Use local test accounts only. The unrelated prototype endpoints, account lifecycle and production deployment need separate review.

## Block sends after failed room transitions

Wait for room history before sending. If joining fails, select a room again before retrying.

Task deletion requires both the signed-in owner and task ID. A missing or inaccessible task returns 404. Use this project as a local exercise with fictional accounts. Verify database access rules against your own test instance before hosting.
