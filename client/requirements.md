## Packages
framer-motion | Page transitions, list animations, and micro-interactions
recharts | Beautiful charts for the dashboard statistics
date-fns | Date formatting and manipulation for study sessions and reminders

## Notes
The application expects Replit Auth via `/api/login` and `/api/auth/user`. 
We are importing `useAuth` from `@/hooks/use-auth` as requested.
The AI Tutor uses SSE at `POST /api/conversations/:id/messages`.
