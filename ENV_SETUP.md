# Environment Variables Setup Guide

## Quick Setup for Local Development

### Step 1: Create `.env.local` file

Navigate to `frontend-main` directory and create a `.env.local` file:

```bash
cd frontend-main
```

Create the file with the following content:

```env
# Backend API URL - IMPORTANT: Use localhost for local development
NEXT_PUBLIC_DOMAIN_URL=http://localhost:3001

# Frontend URL
NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000

# JWT Secret (must match backend)
USER_TOKEN_SECRET=your_jwt_secret_key_here

# Google OAuth (must match backend)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

### Step 2: Restart Next.js Development Server

**CRITICAL**: After creating or updating `.env.local`, you **MUST** restart your Next.js development server:

1. Stop the current server (Ctrl+C)
2. Delete the `.next` cache folder (optional but recommended):
   ```bash
   rm -rf .next
   # On Windows PowerShell:
   Remove-Item -Recurse -Force .next
   ```
3. Start the server again:
   ```bash
   npm run dev
   ```

### Step 3: Verify Configuration

Check the browser console. You should see:
- No warnings about missing `NEXT_PUBLIC_DOMAIN_URL`
- API calls going to `http://localhost:3001` instead of `https://api.sportfanszone.com`

## Troubleshooting

### Frontend still connecting to production API

1. **Check `.env.local` exists** in `frontend-main` directory
2. **Verify `NEXT_PUBLIC_DOMAIN_URL`** is set to `http://localhost:3001`
3. **Clear Next.js cache**: Delete `.next` folder and restart
4. **Restart the dev server** - Environment variables are only loaded at startup
5. **Check for other env files** - `.env.production` or `.env` might override `.env.local`

### API calls failing with CORS errors

1. **Check backend is running** on port 3001
2. **Verify backend `.env`** has `FRONTEND_URL=http://localhost:3000`
3. **Restart backend server** to apply CORS changes

### Still seeing production URLs

- **Hard refresh** browser (Ctrl+Shift+R or Cmd+Shift+R)
- **Clear browser cache**
- **Check network tab** to see actual API calls being made
- **Look for console warnings** from `apiConfig.ts` about missing env vars

## Environment Variable Priority

Next.js loads environment variables in this order (highest priority first):

1. `.env.local` (always loaded, except in test)
2. `.env.development` or `.env.production` (based on NODE_ENV)
3. `.env`

**Note**: Only variables prefixed with `NEXT_PUBLIC_` are exposed to the browser. Variables without this prefix are only available server-side.

## Production Setup

For production deployment on Vercel:

1. Go to Vercel project settings
2. Navigate to "Environment Variables"
3. Add:
   - `NEXT_PUBLIC_DOMAIN_URL=https://api.sportfanszone.com`
   - `NEXT_PUBLIC_FRONTEND_URL=https://sportfanszone.com`
   - Other required variables

## Additional Notes

- The application now includes centralized API URL configuration in `lib/apiConfig.ts`
- All API calls automatically use the correct URL based on environment
- Warnings will appear in console if environment variables are misconfigured







