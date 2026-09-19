"use client";
import { useState, useEffect, useMemo } from "react";
import clientFetcher from "@/lib/clientFetcher";
import { Club } from "@/types";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { Input } from "@/app/components/ui/input";
import Image from "next/image";
import { FiSearch } from "react-icons/fi";

export default function ClubsDropdown({
  value,
  handleChange,
}: {
  value?: string;
  handleChange?: (value: string) => void;
}) {
  const [activeClub, setActiveClub] = useState("Choose club");
  const [clubs, setClubs] = useState<Club[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const getClubs = async () => {
    const data: { clubs: Club[] } = await clientFetcher(
      `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_clubs`,
      "GET"
    );

    setClubs(data?.clubs || []);
  };

  useEffect(() => {
    getClubs();
  }, []);

  // Filter and sort clubs alphabetically
  const filteredAndSortedClubs = useMemo(() => {
    return clubs
      .filter((club) =>
        club.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [clubs, searchTerm]);

  const handleClubChange = (clubName: string, clubId: string) => {
    setActiveClub(clubName);
    handleChange?.(clubId);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="text-sm font-bold text-primary border-[0.5px] border-primary w-fit rounded-lg hover:bg-primary/20 transition-all cursor-pointer p-2 px-4">
          {activeClub}
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="start">
        <div className="p-2">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search clubs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              className="pl-10 pr-3 py-2 text-sm"
            />
          </div>
        </div>
        <DropdownMenuGroup>
          {filteredAndSortedClubs.length > 0 ? (
            filteredAndSortedClubs.map((club, index) => (
              <DropdownMenuItem
                onClick={() => handleClubChange(club.name, club.id.toString())}
                key={index}
                className="cursor-pointer"
              >
                <div className="flex justify-start items-center gap-3">
                  <Image
                    src={club.logo}
                    width={200}
                    height={200}
                    alt={club.name}
                    className="h-10 w-10 object-cover rounded-full"
                  />
                  <span className="text-sm">{club.name}</span>
                </div>
              </DropdownMenuItem>
            ))
          ) : (
            <DropdownMenuItem disabled>
              {searchTerm ? "No clubs found" : "No clubs available"}
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
