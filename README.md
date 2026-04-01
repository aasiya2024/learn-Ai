# AI-study
# AI-study

## Deploy On Vercel (Frontend + Backend)

### Backend Deployment

1. In Vercel, create a new project and select the `backend` folder.
2. Keep default settings (Node.js project).
3. Add Environment Variables in Vercel Project Settings:
	- `MONGO_URI`
	- `JWT_SECRET`
	- `GEMINI_API_KEY`
4. Deploy.
5. Copy backend URL, for example:
	- `https://your-backend-project.vercel.app`

### Frontend Deployment

1. Create another Vercel project and select the `frontend` folder.
2. Add Environment Variable:
	- `VITE_API_BASE_URL=https://your-backend-project.vercel.app/api`
3. Deploy.

### Notes

- Frontend is configured to call API from `VITE_API_BASE_URL`.
- For local development, fallback API URL remains `http://localhost:3000/api`.
- Backend is configured for Vercel serverless using `backend/api/index.js` and `backend/vercel.json`.
# learn-Ai
