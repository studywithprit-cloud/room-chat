# Room Chat client

Join a named room and exchange messages over Socket.IO. The interface expects the Express server on port 5000. The test mocks user lookup and socket events.

## Run from this directory

```powershell
npm ci
npm test -- --watchAll=false --runInBand
npm run build
npm start
```

See the [project guide](../README.md) for setup and limitations.
