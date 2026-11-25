# Guide Camp Nairobi app

A static, installable, offline-capable web app. No build step.

## Deploy to Vercel

Option 1, Vercel CLI (needs Node.js):
    cd guide-camp-nairobi
    npx vercel --prod
Answer the prompts with the defaults. When asked for a framework, choose "Other".

Option 2, GitHub:
1. Create a new private GitHub repository.
2. Upload every file in this folder (the cards folder can go in a second upload if GitHub limits you to 100 files).
3. In Vercel, choose Add New > Project, import the repository, framework preset "Other", and deploy.

## Keeping it private
Search engines are told not to index it. For a password, turn on Deployment Protection in the Vercel project settings.

## Rehearsal
Add ?now=2026-12-01T10:15 to the address to see the app as it will look at that moment in Nairobi.
