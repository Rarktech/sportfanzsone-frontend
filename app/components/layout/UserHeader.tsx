"use client";

import { useState, useEffect, useContext } from "react";
import { useLogoutStore } from "@/stores/useLogoutStore";
import { useSidebar } from "@/app/(pages)/context/SideBarContext";

import Image from "next/image";
import Link from "next/link";
import UserAvatar from "@/app/components/ui/UserAvatar";
import NotificationDropdown from "@/app/components/ui/NotificationDropdown";
import { FiMenu, FiArrowRight } from "react-icons/fi";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/app/components/ui/dropdown-menu";
import { Logout } from "@/app/components/ui/Logout";
import CreatePost from "@/app/components/ui/CreatePost";
import Searchbar from "@/app/components/ui/Searchbar";
import { UserContext } from "@/app/context/UserContext";

const Header = () => {
  const { user } = useContext(UserContext);
  const { setShowLogoutConfirm } = useLogoutStore();
  const { isBarOpen, toggleSidebar } = useSidebar();
  const [logo, setLogo] = useState("/images/logo.png");

  const updateLogo = () => {
    const width = window.innerWidth;
    if (width < 768) {
      setLogo("/images/logoIcon.png");
    } else {
      setLogo("/images/logo.png");
    }
  };

  useEffect(() => {
    updateLogo();

    window.addEventListener("resize", updateLogo);
    return () => window.removeEventListener("resize", updateLogo);
  }, []);

  return (
    <div className="flex items-center justify-between p-2 gap-5 sm:gap-10 border-b-2 border-gray-200 sticky top-0 bg-white z-10 h-20">
      {/* Overlay for mobile sidebar */}
      {isBarOpen && (
        <div
          onClick={toggleSidebar}
          className="w-full h-screen absolute top-20 left-0 bg-black/50 md:hidden backdrop-blur-xs"
        />
      )}

      <div className="flex items-center justify-between gap-2">
        {/* Mobile Hamburger Toggle */}
        <button
          onClick={toggleSidebar}
          className="md:hidden cursor-pointer hover:opacity-90 transition mr-2 z-10"
        >
          <FiMenu className="w-5 h-5" />
        </button>

        {/* Logo */}
        <Link href="/">
          <Image
            className="max-w-5.5 w-30 md:max-w-40 md:w-40"
            src={logo}
            alt="Logo"
            width={160}
            height={160}
          />
        </Link>
      </div>

      {/* Searchbar */}
      <Searchbar className="w-fit max-w-130 m-auto flex-1" />

      {/* Nav */}
      {user ? (
        <div className="text-2xl flex items-center justify-between gap-3">
          <div id="tour-notifications">
            <NotificationDropdown />
          </div>

          {/* Create post dialog */}
          <div id="tour-create-post">
            <CreatePost user={user} />
          </div>

          {/* User Avatar and Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div>
                <UserAvatar
                  alt={`${user.firstName?.[0]}${user.lastName?.[0]}`}
                  src={user.profileImageUrl}
                  className="text-base cursor-pointer"
                />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="start">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuGroup>
                <Link href="/user/dashboard">
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                </Link>
                <Link href="/user/settings">
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                </Link>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={() => setShowLogoutConfirm(true)}>
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Logout />
        </div>
      ) : (
        <div className="hidden md:flex items-center justify-between gap-6 pr-2">
          <Link href="/auth/login">Login</Link>
          <Link
            href="/auth/signup"
            className="bg-white font-semibold text-black py-1 px-4 ml-3 rounded-3xl flex items-center gap-1 shadow-md hover:shadow-xl transition-all"
          >
            <span>Signup</span>
            <FiArrowRight className="size-5.5" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default Header;
