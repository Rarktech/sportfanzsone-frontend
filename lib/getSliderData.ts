import { cache } from "react";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";

interface SliderImage {
  id: string;
  url: string;
  name?: string;
  size?: number;
}

interface SliderData {
  status: string;
  data: SliderImage[];
}

export default cache(async function getSliderData(): Promise<SliderImage[]> {
  try {
    const response = await fetcher<SliderData>(getApiUrl("/api/slider"));
    return response?.data || [];
  } catch (error) {
    // During build, if backend is unavailable, return empty array
    // ISR will retry on the next revalidation
    if (typeof window === 'undefined') {
      console.warn("Failed to fetch slider data during build:", error);
    }
    return [];
  }
});



