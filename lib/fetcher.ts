type FetchAction = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

export default async function fetcher<T>(
  url: string,
  action: FetchAction = "GET",
  data?: any
): Promise<T> {
  try {
  const res = await fetch(url, {
    method: action,
    headers: {
      "Content-Type": "application/json",
    },
    body: action !== "GET" && data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  if (!res.ok) {
      // Try to get error message from response body
      let errorMessage = res.statusText;
      try {
        const errorData = await res.json();
        errorMessage = errorData.message || errorData.error || res.statusText;
      } catch {
        // If response is not JSON, use status text
      }

      const error = new Error(`Failed to ${action} data from ${url}: ${errorMessage}`);
      
      // Log detailed error in development
      if (process.env.NODE_ENV === 'development' || typeof window !== 'undefined') {
        console.error(`[Fetcher Error] ${action} ${url}`, {
          status: res.status,
          statusText: res.statusText,
          message: errorMessage,
        });
      }
      
      throw error;
  }

  return res.json() as Promise<T>;
  } catch (error) {
    // Handle network errors and other fetch failures
    if (error instanceof TypeError && error.message.includes('fetch')) {
      const networkError = new Error(
        `Network error: Unable to connect to ${url}. Please check your internet connection and ensure the backend server is running.`
      );
      
      if (process.env.NODE_ENV === 'development' || typeof window !== 'undefined') {
        console.error('[Fetcher Network Error]', {
          url,
          action,
          error: error.message,
        });
      }
      
      throw networkError;
    }
    
    // Re-throw other errors
    throw error;
  }
}
