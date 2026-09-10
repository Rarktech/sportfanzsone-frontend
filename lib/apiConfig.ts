/**
 * Centralized API URL Configuration
 * 
 * This utility ensures all API calls use the correct backend URL
 * based on environment variables, with proper validation and fallbacks.
 */

/**
 * Get the backend API base URL
 * @returns The backend API base URL
 */
export function getApiBaseUrl(): string {
  // In Next.js, NEXT_PUBLIC_* variables are available on both client and server
  const apiUrl = process.env.NEXT_PUBLIC_DOMAIN_URL;

  // Validate and return the API URL
  if (apiUrl) {
    // Remove trailing slash if present
    return apiUrl.replace(/\/$/, '');
  }

  // Fallback for development
  const isDevelopment = process.env.NODE_ENV !== 'production';
  if (isDevelopment) {
    const fallback = 'http://localhost:3001';
    
    // Warn in development if env var is missing
    if (typeof window === 'undefined') {
      // Server-side warning
      console.warn(
        '⚠️  WARNING: NEXT_PUBLIC_DOMAIN_URL is not set!\n' +
        '   Using fallback: http://localhost:3001\n' +
        '   To fix: Create .env.local file with NEXT_PUBLIC_DOMAIN_URL=http://localhost:3001'
      );
    } else {
      // Client-side warning
      console.warn(
        '%c⚠️ NEXT_PUBLIC_DOMAIN_URL not set! Using fallback: http://localhost:3001\n' +
        'Create .env.local file with: NEXT_PUBLIC_DOMAIN_URL=http://localhost:3001',
        'color: orange; font-weight: bold;'
      );
    }
    
    return fallback;
  }

  // Production fallback (should not happen if properly configured)
  console.error(
    '❌ ERROR: NEXT_PUBLIC_DOMAIN_URL is required in production!\n' +
    'Please set NEXT_PUBLIC_DOMAIN_URL in your environment variables.'
  );
  
  // In production, we should not use a fallback, but we'll return a safe value
  return 'https://api.sportfanszone.com';
}

/**
 * Build a full API URL from an endpoint path
 * @param endpoint - API endpoint path (e.g., '/api/root/get_top_conversations')
 * @returns Full API URL
 */
export function getApiUrl(endpoint: string): string {
  const baseUrl = getApiBaseUrl();
  // Ensure endpoint starts with /
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${baseUrl}${normalizedEndpoint}`;
}

/**
 * Validate that the API URL is configured correctly
 * @returns true if configuration is valid, false otherwise
 */
export function validateApiConfig(): boolean {
  const apiUrl = process.env.NEXT_PUBLIC_DOMAIN_URL;
  
  if (!apiUrl) {
    return false;
  }

  // Warn if trying to use production URL in development
  if (process.env.NODE_ENV === 'development' && apiUrl.includes('sportfanszone.com')) {
    console.warn(
      '%c⚠️ WARNING: Using production API URL in development mode!\n' +
      `Current: ${apiUrl}\n` +
      'For local development, set NEXT_PUBLIC_DOMAIN_URL=http://localhost:3001 in .env.local',
      'color: orange; font-weight: bold;'
    );
    return false;
  }

  return true;
}

// Export the base URL as a constant for convenience
export const API_BASE_URL = getApiBaseUrl();







