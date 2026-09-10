type FetchAction = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

export default async function clientFetcher<T>(
  url: string,
  action: FetchAction = "GET",
  data?: any
): Promise<T> {
  try {
    // Get JWT token from cookie
    let token = null;
    if (typeof window !== 'undefined') {
      const cookies = document.cookie.split(';');
      const tokenCookie = cookies.find(cookie => cookie.trim().startsWith('userToken='));
      if (tokenCookie) {
        token = decodeURIComponent(tokenCookie.split('=')[1]);
        console.log('🔑 Token found in clientFetcher:', token ? 'YES' : 'NO');
      } else {
        console.log('❌ No userToken cookie found. Available cookies:', document.cookie);
      }
    }
    
    const headers: Record<string, string> = {};
    
    // Add Authorization header if token exists
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    
    // Handle FormData vs JSON data
    let body: any = undefined;
    if (action !== "GET" && data) {
      if (data instanceof FormData) {
        // For FormData, don't set Content-Type - let browser set it with boundary
        body = data;
      } else {
        // For JSON data, set Content-Type and stringify
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(data);
      }
    }
    
    const res = await fetch(url, {
      method: action,
      headers,
      body,
      credentials: "include",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(`Failed to ${action} data from ${url}: ${res.statusText}`);
    }

    return res.json() as Promise<T>;
  } catch (error) {
    console.error(`clientFetcher error for ${url}:`, error);
    throw error;
  }
}
