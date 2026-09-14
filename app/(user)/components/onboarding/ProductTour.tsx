"use client";

import { useEffect, useRef } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import clientFetcher from "@/lib/clientFetcher";

const DOMAIN = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";

interface ProductTourProps {
  run: boolean;
  onFinish: () => void;
}

export default function ProductTour({ run, onFinish }: ProductTourProps) {
  const finishedRef = useRef(false);

  useEffect(() => {
    if (!run) return;
    finishedRef.current = false;

    const finish = async () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      try {
        await clientFetcher(`${DOMAIN}/api/user/complete_tour`, "POST");
      } catch (err) {
        console.error("Failed to mark product tour as complete:", err);
      } finally {
        onFinish();
      }
    };

    const driverObj = driver({
      showProgress: true,
      allowClose: true,
      popoverClass: "sfz-tour-popover",
      onDestroyed: () => {
        finish();
      },
      steps: [
        {
          element: "#tour-create-post",
          popover: {
            title: "Create a post",
            description: "Share updates, news, or highlights with your fellow fans here.",
            side: "bottom",
          },
        },
        {
          element: "#tour-fan-clubs",
          popover: {
            title: "Fan your clubs",
            description:
              "Add the clubs you support here — this shows on your profile so others can see who you fan.",
            side: "left",
          },
        },
        {
          element: "#tour-leagues-follow",
          popover: {
            title: "Leagues you follow",
            description: "Follow leagues to keep up with their clubs and topics.",
            side: "left",
          },
        },
        {
          element: "#tour-clubs-follow",
          popover: {
            title: "Clubs you follow",
            description: "Follow clubs to see their posts in your feed.",
            side: "left",
          },
        },
        {
          element: "#tour-notifications",
          popover: {
            title: "Notifications",
            description: "Stay on top of replies, likes, and follows here.",
            side: "bottom",
          },
        },
      ],
    });

    driverObj.drive();

    return () => {
      driverObj.destroy();
    };
  }, [run]);

  return null;
}
