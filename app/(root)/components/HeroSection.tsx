import getSliderData from "@/lib/getSliderData";
import HeroSectionClient from "./HeroSectionClient";

const HeroSection = async () => {
  try {
  const sliderImages = await getSliderData();
    return <HeroSectionClient sliderImages={sliderImages || []} />;
  } catch (error) {
    console.error("Error fetching slider data:", error);
    // Pass empty array to let client component retry
    return <HeroSectionClient sliderImages={[]} />;
  }
};

export default HeroSection;
