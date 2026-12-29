# HireLog

A job application tracker. Keep companies, roles, applications and every conversation in one place, and see who needs a follow-up.

This is the web app. The API is written in Go: [HireLog-API](https://github.com/mrinshad/HireLog-API). There is also a separate mobile app: [hireLog-app](https://github.com/mrinshad/hireLog-app).

## Features

- **Dashboard:** application statistics and pipeline
- **Applications:** status, status history, contacts, and a follow-up list
- **Companies and roles:** job links, sources, recruiter details and notes
- **Communications:** a log of messages for each application
- **Accounts:** private data for each user, with JWT sign-in

## Built with

Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, React Hook Form and Zod.

## Run it locally

Start [HireLog-API](https://github.com/mrinshad/HireLog-API) first.

```bash
git clone https://github.com/mrinshad/HireLog-UI.git
cd HireLog-UI
npm install
npm run dev
```

Open http://localhost:3000. The app expects the API at `http://localhost:8080/api/v1`. To change that, set `NEXT_PUBLIC_API_URL` in `.env.local`.
