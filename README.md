# CART3R AI

A mobile-friendly AI chat app powered by Groq.

## Important: keep your API key private

The Groq API key is **not included** in this ZIP. That is intentional: putting a real key in a downloadable project or GitHub repository can expose it to other people.

The app sends chat requests through its Node.js server. The key stays on the server and is never sent to the browser.

## Run locally

1. Install Node.js 18 or newer.
2. Extract this ZIP.
3. Open a terminal in the `CART3R-AI` folder.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Copy `.env.example` to a new file named `.env`.
6. Open `.env` and replace `your_groq_api_key_here` with your Groq API key.
7. Start the app:

   ```bash
   npm start
   ```

8. Open `http://localhost:3000`.

Do not upload `.env` to GitHub. The included `.gitignore` excludes it.

## Deploy

This project needs a Node.js host because the API key must stay server-side. On your hosting provider:

- Set the build/install command to `npm install`.
- Set the start command to `npm start`.
- Add an environment variable named `GROQ_API_KEY` with your Groq key.
- Optionally set `GROQ_MODEL` to a model currently available to your Groq account.

Do not put the key in `public/`, HTML, JavaScript, screenshots, or GitHub commits.

## Project structure

```text
CART3R-AI/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## Troubleshooting

- **“API key is not configured”**: check that `.env` exists locally or that `GROQ_API_KEY` is set in your host's environment variables.
- **401 / invalid API key**: create or rotate the key in the Groq Console and update the environment variable.
- **Model error**: set `GROQ_MODEL` to a model currently enabled for your Groq account.
- **Do not share your key in chat.** If you already exposed it publicly, revoke it and create a new one.
