Postman quick guide:
1. Start Next.js at http://localhost:3000.
2. Import Eventora.postman_collection.json.
3. Register or login. Postman should retain the event_session cookie automatically.
4. Provider-only: login as provider@eventora.demo / demo1234 before creating listings.
5. Set collection variables listingId and bookingId to actual IDs returned by your requests.
Note: Payment endpoint stores a pending payment record only. It does not process real money.
