MYDASHBOARD — ready to run
1. Extract the ZIP and open the UserDashboard folder in VS Code.
2. Open Terminal > New Terminal and run: python -m http.server 3000
   On Windows, if python is not found, try: py -m http.server 3000
3. Open http://localhost:3000/ in your browser. Keep the terminal running.
   Alternatively use Live Server, but email confirmation may redirect to port 3000 by default.
4. Sign up using your own email and a password of at least 8 characters. If email verification is required, confirm it and return to the login page.
5. Log in, fill the profile, click Save changes, then refresh to verify persistence.
6. You can check the saved row in Supabase > Table Editor > profiles.

The project URL and public key are already configured. The database schema and RLS policies have already been applied.
A profile row is created on the first successful Save changes. Passwords are handled by Supabase Auth.
If email confirmation opens the wrong URL, set Authentication > URL Configuration > Site URL to http://localhost:3000 (only for local development) and retry.
The website requires internet access for the Supabase client library and backend.
HTML, CSS and JavaScript are separate, with no build tools required.
