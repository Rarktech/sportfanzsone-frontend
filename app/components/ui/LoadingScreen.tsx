"use client";

import { useEffect, useState, useRef } from "react";
import lottie from "lottie-web";

interface LoadingScreenProps {
  size?: "small" | "medium" | "large";
}

const LoadingScreen = ({ size = "medium" }: LoadingScreenProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<any>(null);

  useEffect(() => {
    // Trigger fade-in animation
    const timer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (containerRef.current && !animationRef.current) {
      const container = containerRef.current;
      const loadAnimation = async () => {
        try {
          // Load the Lottie JSON file
          const response = await fetch('/animations/world-map-blue.json');
          const data = await response.json();
          
          animationRef.current = lottie.loadAnimation({
            container: container as Element,
            renderer: 'svg',
            loop: true,
            autoplay: true,
            animationData: data
          });

          animationRef.current.addEventListener('DOMLoaded', () => {
            console.log('Lottie animation loaded successfully');
          });

        } catch (error) {
          console.error('Failed to load Lottie animation:', error);
          setUseFallback(true);
        }
      };

      loadAnimation();
    }

    return () => {
      if (animationRef.current) {
        animationRef.current.destroy();
        animationRef.current = null;
      }
    };
  }, []);

  const sizeClasses = {
    small: "w-24 h-24",
    medium: "w-48 h-48",
    large: "w-64 h-64",
  };

  return (
    <div
      className={`fixed inset-0 bg-white/95 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="flex items-center justify-center">
        <div className={`${sizeClasses[size]} flex items-center justify-center relative`}>
          {useFallback ? (
            // Fallback: Custom CSS animation with Sportfanszone branding
            <div className="w-full h-full flex items-center justify-center">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 bg-blue-600 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          ) : (
            <div 
              ref={containerRef}
              className="w-full h-full"
              style={{ minHeight: '100px', minWidth: '100px' }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
