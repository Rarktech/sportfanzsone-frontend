"use client";
import { useState, useEffect } from "react";
import { Advertisement } from "@/types";
import clientFetcher from "@/lib/clientFetcher";
import AdvertisementTable from "./components/AdvertisementTable";
import AddAdvertisementModal from "./components/AddAdvertisementModal";
import EditAdvertisementModal from "./components/EditAdvertisementModal";

export default function AdvertisementsPage() {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<Advertisement | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [adTypeFilter, setAdTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchAdvertisements = async (page = 1, search = "", adType = "", status = "") => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        search,
        adType,
        status,
      });

      const result = await clientFetcher<{
        advertisements: Advertisement[];
        total: number;
        page: number;
        totalPages: number;
      }>(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/admin/advertisements?${params}`,
        "GET"
      );

      setAdvertisements(result.advertisements);
      setTotalPages(result.totalPages);
      setCurrentPage(result.page);
    } catch (error) {
      console.error("Error fetching advertisements:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvertisements(currentPage, searchTerm, adTypeFilter, statusFilter);
  }, [currentPage, searchTerm, adTypeFilter, statusFilter]);

  const handleAddSuccess = () => {
    setIsAddModalOpen(false);
    fetchAdvertisements(currentPage, searchTerm, adTypeFilter, statusFilter);
  };

  const handleEditSuccess = () => {
    setIsEditModalOpen(false);
    setEditingAd(null);
    fetchAdvertisements(currentPage, searchTerm, adTypeFilter, statusFilter);
  };

  const handleEdit = (ad: Advertisement) => {
    setEditingAd(ad);
    setIsEditModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this advertisement?")) return;

    try {
      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/admin/delete_advertisement/${id}`,
        "DELETE"
      );
      fetchAdvertisements(currentPage, searchTerm, adTypeFilter, statusFilter);
    } catch (error) {
      console.error("Error deleting advertisement:", error);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Advertisements</h1>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Add Advertisement
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search advertisements..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ad Type
            </label>
            <select
              value={adTypeFilter}
              onChange={(e) => setAdTypeFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Types</option>
              <option value="topics_card">Topics Card</option>
              <option value="sidebar_rectangle">Sidebar Rectangle</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm("");
                setAdTypeFilter("");
                setStatusFilter("");
                setCurrentPage(1);
              }}
              className="w-full bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      <AdvertisementTable
        advertisements={advertisements}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {isAddModalOpen && (
        <AddAdvertisementModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={handleAddSuccess}
        />
      )}

      {isEditModalOpen && editingAd && (
        <EditAdvertisementModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingAd(null);
          }}
          onSuccess={handleEditSuccess}
          advertisement={editingAd}
        />
      )}
    </div>
  );
}
