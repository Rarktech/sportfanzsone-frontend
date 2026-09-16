"use client";
import { useContext } from "react";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/app/(pages)/context/SideBarContext";
import {
  FiChevronRight,
  FiHome,
  FiUsers,
  FiCalendar,
  FiGrid,
  FiTrendingUp,
} from "react-icons/fi";
import LeftSidebarLink from "@/app/components/ui/LeftSidebarLink";
import { UserContext } from "@/app/context/UserContext";
import { Button } from "@/app/components/ui/button";
import LiveCounter from "@/app/components/ui/LiveCounter";
import AdvertisementsDisplay from "@/app/components/ui/AdvertisementsDisplay";

const navItems = [
  { href: "/", text: "Home", icon: FiHome },
  { href: "/leagues", text: "Fanszone", icon: FiUsers },
  { href: "/topics", text: "Topics", icon: FiCalendar },
  { href: "/trending", text: "Trending", icon: FiTrendingUp, authRequired: true },
];

const LeftSidebar = () => {
  const { user } = useContext(UserContext);
  const pathName = usePathname();
  const { isBarOpen, toggleSidebar } = useSidebar();
  return (
    <div className="w-fit h-fit fixed md:sticky top-20 left-0 z-20">
      {/* Toggle Button */}
      <button
        onClick={toggleSidebar}
        className={`${
          isBarOpen ? "rotate-z-0" : "rotate-z-180"
        } bg-white absolute top-[50%] right-0 w-8 h-8 border-black/20 border-2 rounded-full cursor-pointer hidden md:grid place-content-center -translate-y-[100%] translate-x-[50%] transition-transform duration-500 hover:bg-gray-100 hover:border-black/60 z-10`}
      >
        <FiChevronRight />
      </button>

      <div
        className={`${
          isBarOpen ? "min-w-80 w-80 p-4" : "min-w-0 w-0 p-0 md:ml-6"
        } rounded-tr-2xl rounded-br-2xl min-h-[calc(100vh-5em)] max-h-[calc(100vh-5em)] border-r-2 border-gray-200 overflow-hidden transition-all duration-300 ease-in-out bg-white flex`}
      >
        <div
          className={`${
            isBarOpen ? "translate-x-0" : "-translate-x-[100%]"
          } w-72 flex flex-col transition-all duration-400 ease-in-out`}
        >
          {/* Sidebar Content */}
          <div className="flex flex-col gap-4 flex-1">
            <nav className="flex flex-col gap-6 pr-4 pb-4">
              {navItems
                .filter((item) => !item.authRequired || user)
                .map(({ href, text, icon }, index) => (
                  <LeftSidebarLink
                    key={index}
                    href={href}
                    text={text}
                    isActive={href === pathName}
                    icon={icon}
                  />
                ))}
              {user?.role === "admin" && (
                <LeftSidebarLink
                  href="/admin/dashboard"
                  text="Admin"
                  isActive={"/admin/dashboard" === pathName}
                  icon={FiGrid}
                />
              )}
            </nav>
            
            {/* Sidebar Advertisement */}
            <div className="px-4 py-2">
              <AdvertisementsDisplay 
                adType="sidebar_rectangle" 
                className="w-full"
              />
            </div>
            
            {/* Live Counter */}
            <div className="px-4 py-2 border-t border-gray-200 mt-auto">
              <LiveCounter className="text-xs" />
            </div>
            
            {/* Authentication buttons for non-logged in users */}
            {!user && (
              <div className="px-4 py-2">
                <div className="space-y-3">
                  <Button
                    onClick={() => window.location.href = "/auth/login"}
                    className="w-full"
                  >
                    Sign In
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => window.location.href = "/auth/signup"}
                    className="w-full"
                  >
                    Sign Up
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeftSidebar;
