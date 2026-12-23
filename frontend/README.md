# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Open the development app on a phone

Run the frontend with `npm run dev` and open `http://<computer-LAN-IP>:5173` on a phone connected to the same network. The API and Socket.IO use the page's host on port `5000` by default, so that port must also be reachable from the phone.

For router port forwarding, forward both frontend port `5173` and backend port `5000` to the computer. Set `CLIENT_URLS` in `backend/.env` to the frontend origin, for example `http://<public-host>:5173`. If the public API port is not `5000`, set `VITE_API_URL` in `frontend/.env.local`, for example `http://<public-host>:<public-api-port>/api`, then restart Vite.

For the Vercel production deployment, `vercel.json` proxies `/api/*` and `/socket.io/*` to the backend so authentication cookies stay on the frontend's first-party domain. Update those rewrite destinations if the production backend host changes.

Do not expose an unauthenticated development server or plain-HTTP login to the public internet; use HTTPS and a production deployment for public access.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
