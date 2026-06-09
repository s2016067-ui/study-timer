<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/13998540-de33-4a22-ba06-a7c77a4be401

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Supabase (optional persistent backend)

To persist study logs using Supabase, set the following environment variables in your `.env.local` or system environment:

- `SUPABASE_URL` — your Supabase project URL
- `SUPABASE_SERVICE_KEY` — your Supabase service_role key (recommended for server)

Create a table named `study_logs` with columns matching the app's `StudyLog` shape (for example: `id`, `subject`, `duration`, `date`, `startTime`, `endTime`, `goal`, `notes`, `completed`, `aiCritique`). The server provides `/api/logs` GET and POST endpoints which read/write that table.

If Supabase is not configured, the app will continue to use localStorage transparently.
