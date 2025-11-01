# Agentic Chat

Agentic Chat is a lightweight ChatGPT-style interface built with Next.js, Tailwind CSS, and the OpenAI Chat Completions API. Conversations run entirely through the API route, so you can drop your own OpenAI API key into the environment and deploy.

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the example environment file and supply a valid OpenAI key:

```bash
cp .env.local.example .env.local
# edit .env.local and set OPENAI_API_KEY
```

### 3. Run the development server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to try the chat UI.

## Scripts

- `npm run dev` – Start the development server
- `npm run build` – Create a production build
- `npm start` – Run the production server
- `npm run lint` – Check code quality with ESLint

## Deployment

The project is ready for Vercel deployment. Ensure `OPENAI_API_KEY` is configured in the Vercel project settings before promoting to production.

## Tech Stack

- Next.js App Router (TypeScript)
- Tailwind CSS
- OpenAI Node SDK

## Notes

- All messages are stored client-side; no persistence beyond the current browser session.
- Server-side validation ensures the OpenAI API key is present before requests are forwarded.
