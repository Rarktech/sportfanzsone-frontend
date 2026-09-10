# Frontend Environment Setup Script

# Create .env.local file with the correct JWT secret
echo "# Backend API URL" > .env.local
echo "DOMAIN_URL=http://localhost:3001" >> .env.local
echo "NEXT_PUBLIC_DOMAIN_URL=http://localhost:3001" >> .env.local
echo "" >> .env.local
echo "# Frontend URL" >> .env.local
echo "NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000" >> .env.local
echo "" >> .env.local
echo "# JWT Secret (should match backend)" >> .env.local
echo "USER_TOKEN_SECRET=your_jwt_secret_key_here_12345" >> .env.local
echo "" >> .env.local
echo "# Google OAuth (should match backend)" >> .env.local
echo "NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id" >> .env.local

echo "Frontend environment file created!"
echo "Make sure USER_TOKEN_SECRET matches the backend .env file"
