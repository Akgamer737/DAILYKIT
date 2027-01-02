# DailyKit setup
1. Firebase Authentication: enable Email/Password and Google; add your domain under Authorised domains.
2. Realtime Database > Rules: paste database.rules.json and publish.
3. Netlify environment variables: GRAM_API_KEY (use a test_ key first) and FIREBASE_SERVICE_ACCOUNT (the service account JSON on one line).
4. Deploy with Git or `netlify deploy --prod` (drag and drop does not install the payment function).
5. Admin: sign in, open /admin.html, copy your user ID, then add admins/<ID> = true in the database.
6. Replace YOUR-DOMAIN, then submit sitemap.xml in Google Search Console.
