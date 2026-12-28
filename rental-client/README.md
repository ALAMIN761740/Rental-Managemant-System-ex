# RentSpace BD client

React 19, Vite, Tailwind CSS 4, React Router, Axios, lucide-react.

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:5173
npm run lint
npm run build            # output: dist/
npm run preview          # http://localhost:4173 (add it to CLIENT_URL on the server)
```

Before deploying to Vercel, replace `YOUR-RENDER-SERVICE` in `vercel.json`. See `../docs/DEPLOYMENT.md`.
