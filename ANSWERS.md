1. Is DELETE still idempotent?
Yes. Idempotent means repeating a request leaves the server in the same state as sending it once. The first DELETE removes event 2 (204), and the second returns 404 because it's already gone. The response differs, but the state is the same: event 2 doesn't exist.

2. CORS: who blocks, and why can curl read it?
The browser blocks it. The API on port 3000 does answer, but the browser sees a different origin (5173 vs 3000) and refuses to give the response to the Vue app unless the server sends Access-Control-Allow-Origin. curl isn't a browser and doesn't enforce CORS, so it reads the response anyway.

3. Who creates EventsService?
Nest does, through dependency injection. When the app starts, Nest reads the modules, creates one EventsService and passes it into the controller's constructor. Only one instance exists (a singleton), shared by everything that asks for it, including BookingsService.

4. Which line refuses booked: 50?
forbidNonWhitelisted: true in the ValidationPipe in setup.ts, which returns 400 with "property booked should not exist". Without it, whitelist: true silently strips booked, so the request succeeds with 201 and the event is created with booked: 0.

5. Why is the seats rule in BookingsService?
The service is the one place that holds the rules and the data, so every route that books seats goes through the same check. The controller should only pass requests through. A rule only in the Vue form can be bypassed by anyone sending a request with curl, and two users could also book the last seats at the same time.