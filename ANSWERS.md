# Week 11 answers

1. **One request that returns 401 and one that returns 403?**
`GET /auth/me` with no token returns 401, because the API does not know who you are. `POST /events` as Dara (a student) returns 403, because the API knows who you are but you are not allowed to do it.

2. **Why can an attacker not log in as Dara with her passwordHash? What if we used SHA-256 without a salt?**
The hash cannot be turned back into the password, and login needs the real password, which is hashed again and compared. Argon2 is slow and adds a random salt, so guessing is very hard. SHA-256 without a salt is very fast and gives the same hash for the same password, so attackers could guess billions of passwords per second or use ready-made tables.

3. **A student changes the JWT role to ORGANISER. Which line refuses it, and why?**
`this.jwt.verifyAsync(token)` in `JwtAuthGuard`. The token is signed with `JWT_SECRET`, so after the payload is edited the signature no longer matches. The student does not know the secret, so it throws and the API returns 401.

4. **Why must the API check the role again if the router guard hides /events/new?**
The router guard only changes what the browser shows, and anyone can skip it with curl or Postman. The API is the only place we control, so it must check the token and the role on every request.

5. **What can XSS do with a token in localStorage, and what would an httpOnly cookie change?**
An XSS script can read localStorage, steal the token, and use it from anywhere until it expires. An httpOnly cookie cannot be read by JavaScript, so the token cannot be stolen that way. The browser sends it automatically, so we would then need protection against CSRF.