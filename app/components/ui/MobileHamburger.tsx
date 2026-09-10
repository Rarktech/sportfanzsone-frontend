"use client";

import { useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import { Button } from "@/app/components/ui/button";

interface MobileHamburgerProps {
  onToggle: () => void;
  isOpen: boolean;
}

const MobileHamburger = ({ onToggle, isOpen }: MobileHamburgerProps) => {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onToggle}
      className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
    >
      {isOpen ? (
        <FiX className="h-5 w-5" />
      ) : (
        <FiMenu className="h-5 w-5" />
      )}
    </Button>
  );
};

export default MobileHamburger;
