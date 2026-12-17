# Run Lammah on Replit

1. Open https://replit.com/import and choose GitHub, or use the Repos interface and connect your GitHub account.
2. Import https://github.com/FatimaAlsaggaf/lammah from the main branch.
3. Select Node.js 22.12+ and run npm install --legacy-peer-deps if the dependencies are not installed automatically.
4. In Secrets add GEMINI_API_KEY (server-side only) and optionally GEMINI_MODEL. Default AI_PROVIDER is gemini.
5. Click Run. The included .replit configuration runs npm run dev with port 3000 mapped to the preview. The Express entrypoint binds to 0.0.0.0 and also honors PORT.
6. Run npm run check in Shell. For a production-style process build first, then use npm run start:production.

A connected Git checkout can pull later changes with git pull origin main. The same API handlers are used on Vercel and Express. Secrets and browser-local records are not transferred by Git. Replit workspace and publishing availability depend on the account; no deployment is required to preview the prototype. For Llama use a separate reachable, approved inference endpoint following AI_PROVIDERS.md; Replit does not automatically provision a model or GPU. Replit import and execution require validation in the target workspace.
