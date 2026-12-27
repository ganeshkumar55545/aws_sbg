# Contact form backend

The "Get in touch" form sends each message to paulbhageeratha7@gmail.com through this small server.

## Run it
1. Create a Gmail App Password for the sending account (Google Account > Security > 2-Step Verification > App passwords).
2. Set the environment variables (see .env.example), then start the server:

       export SMTP_USER=your-sending-gmail@gmail.com
       export SMTP_PASSWORD=your-app-password
       export ALLOWED_ORIGIN=https://your-website-domain.com
       python3 server.py

3. In `script.js`, set `CONTACT_API` to the server's public URL, e.g. `https://your-backend.example.com/api/contact`.

No extra packages are needed; it uses only the Python standard library.

## Hosting
Any host that runs Python works (Render, Railway, a VPS). Deploy this folder, set the environment variables on the host, and use its URL for `CONTACT_API`.

## Message format
POST `/api/contact` with JSON `{ "name", "email", "message" }`. The club receives an email whose Reply-To is the visitor's address.
