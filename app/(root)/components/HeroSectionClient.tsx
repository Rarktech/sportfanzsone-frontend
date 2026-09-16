"use client";
import Searchbar from "@/app/components/ui/Searchbar";
import { useState, useEffect } from "react";
import clientFetcher from "@/lib/clientFetcher";
import { getApiUrl } from "@/lib/apiConfig";

interface SliderImage {
  id: string;
  url: string;
}

interface HeroSectionClientProps {
  sliderImages: SliderImage[];
}

const HeroSectionClient = ({ sliderImages }: HeroSectionClientProps) => {
  const [currentBg, setCurrentBg] = useState(0);
  const [images, setImages] = useState<SliderImage[]>(sliderImages || []);

  useEffect(() => {
    const fetchSliderImages = async () => {
      try {
        const response = await clientFetcher<{ status: string; data: SliderImage[] }>(
          getApiUrl("/api/slider")
        );
        if (response?.data && response.data.length > 0) {
          setImages(response.data);
        }
      } catch (err) {
        console.error("Failed to fetch slider images:", err);
      }
    };

    // Fetch on initial mount if no initial slider images provided (client-side fallback)
    // This handles cases where server-side fetch failed
    if (!sliderImages || sliderImages.length === 0) {
      fetchSliderImages();
    }
  }, [sliderImages]);

  useEffect(() => {
    if (images.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentBg((prev) => (prev + 1) % images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <section className="text-white relative w-full h-[60dvh] overflow-hidden">
      {images.map((bg, index) => (
        <div
          key={bg.id || index}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
            index === currentBg ? "opacity-100" : "opacity-0"
          }`}
          style={{ backgroundImage: `url(${bg.url})` }}
        />
      ))}
      <div className="w-full h-screen bg-black/70 absolute top-0 left-0"></div>
      <div className="w-full absolute top-[50%] left-[50%] transform -translate-x-[50%] -translate-y-[50%] text-center px-10">
        <h1 className="font-extrabold text-5xl md:text-6xl mb-5">
          The Home for Sports Lovers
        </h1>
        <p className="mb-6 max-w-100 sm:max-w-full mx-auto text-sm md:text-lg font-light">
          Share your thoughts about the game you love and the team you support
        </p>
        <div id="tour-hero-search">
          <Searchbar
            color="primary"
            autoSearch={false}
            className="bg-white text-black rounded-full w-full m-auto flex justify-center items-center mx-auto"
          />
        </div>
      </div>
    </section>
  );
};

export default HeroSectionClient;



