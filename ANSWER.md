# Week 5 Answers

## 1. Refreshing on /events/2
The Vite dev server answered. It sends back index.html for any path, so the Vue app starts and the router shows the right page. In production, the server must do the same: send index.html for every path that is not a real file. If it doesn't, refreshing on /events/2 gives a 404.

## 2. The guard and /events/new
Yes, a student can still create an event. The guard only blocks the page in the browser, so they can send the POST /events request directly, for example with curl. The server must check the user's role and refuse the request.

## 3. watch with immediate: true vs onMounted
Vue reuses the same component when only the id changes, for example from /events/2 to /events/3. onMounted runs only once, so the page would keep showing the old event. The watch runs again every time the id changes, so the new event loads.

## 4. storeToRefs vs const { events } = store
If you write const { events } = store, you only get a plain copy of the value, and it will not update when the store changes. storeToRefs gives back refs that stay connected to the store. So the page updates when the events load.

## 5. The two booking requests
If the PATCH fails, the booking is saved but the event's seat count is not updated. The data is now wrong, because the seat is taken but still looks free. The server should do both changes together as one transaction, so they both succeed or both fail.