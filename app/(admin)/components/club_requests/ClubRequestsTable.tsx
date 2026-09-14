"use client";

import React, { useEffect, useState, useCallback } from "react";
import DataTable, { TableColumn } from "react-data-table-component";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Check, X, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import clientFetcher from "@/lib/clientFetcher";
import { ClubRequest } from "@/types";

const STATUS_TABS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "", label: "All" },
];

interface ApiResponse {
  clubRequests: ClubRequest[];
  totalClubRequests: number;
  currentPage: number;
  totalPages: number;
}

export function ClubRequestsTable() {
  const [data, setData] = useState<ClubRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [status, setStatus] = useState("pending");
  const [totalRows, setTotalRows] = useState(0);

  const fetchClubRequests = useCallback(
    async (page: number, statusFilter: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(perPage),
        });
        if (statusFilter) params.set("status", statusFilter);

        const result: ApiResponse = await clientFetcher(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/all_club_requests?${params.toString()}`,
          "GET"
        );

        setData(result.clubRequests);
        setTotalRows(result.totalClubRequests);
      } catch (error) {
        console.error("Error fetching club requests:", error);
        setData([]);
      } finally {
        setLoading(false);
      }
    },
    [perPage]
  );

  useEffect(() => {
    fetchClubRequests(currentPage, status);
  }, [currentPage, perPage, status, fetchClubRequests]);

  const refresh = () => fetchClubRequests(currentPage, status);

  const handleApprove = async (row: ClubRequest) => {
    const result = await Swal.fire({
      title: "Approve Club Request",
      text: "This marks the request as handled. You'll still need to add the club/league yourself via Add Club / Add League.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Approve",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    try {
      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/approve_club_request/${row.id}`,
        "PUT"
      );
      Swal.fire("Approved", "The club request has been approved.", "success");
      refresh();
    } catch (error) {
      console.error("Error approving club request:", error);
      Swal.fire("Error!", "Failed to approve club request.", "error");
    }
  };

  const handleReject = async (row: ClubRequest) => {
    const result = await Swal.fire({
      title: "Reject Club Request",
      text: "This request will be marked as rejected.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Reject",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    try {
      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/reject_club_request/${row.id}`,
        "PUT"
      );
      Swal.fire("Rejected", "The club request has been rejected.", "success");
      refresh();
    } catch (error) {
      console.error("Error rejecting club request:", error);
      Swal.fire("Error!", "Failed to reject club request.", "error");
    }
  };

  const handleDelete = async (row: ClubRequest) => {
    const result = await Swal.fire({
      title: "Delete Club Request",
      text: "This will permanently remove the request. This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    try {
      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/delete_club_request/${row.id}`,
        "DELETE"
      );
      Swal.fire("Deleted!", "The club request has been removed.", "success");
      refresh();
    } catch (error) {
      console.error("Error deleting club request:", error);
      Swal.fire("Error!", "Failed to delete club request.", "error");
    }
  };

  const statusBadgeVariant = (s: ClubRequest["status"]) => {
    if (s === "pending") return "default";
    if (s === "rejected") return "destructive";
    return "outline";
  };

  const columns: TableColumn<ClubRequest>[] = [
    {
      name: "Club",
      cell: (row) => <span className="text-sm font-medium">{row.clubName}</span>,
      width: "180px",
    },
    {
      name: "League",
      cell: (row) => <span className="text-sm">{row.leagueName}</span>,
      width: "180px",
    },
    {
      name: "Requested By",
      cell: (row) => (
        <div className="text-xs">
          <div className="font-medium truncate">
            {row.Requester ? `${row.Requester.firstName} ${row.Requester.lastName}` : "Unknown"}
          </div>
          <div className="text-gray-500 truncate">@{row.Requester?.username || "unknown"}</div>
        </div>
      ),
      width: "160px",
    },
    {
      name: "Status",
      cell: (row) => (
        <Badge variant={statusBadgeVariant(row.status)} className="text-xs w-fit capitalize">
          {row.status}
        </Badge>
      ),
      width: "120px",
    },
    {
      name: "Date",
      cell: (row) => (
        <div className="text-xs text-gray-600">{new Date(row.createdAt).toLocaleDateString()}</div>
      ),
      width: "100px",
    },
    {
      name: "Actions",
      cell: (row) => (
        <div className="flex items-center gap-1.5 flex-wrap">
          {row.status === "pending" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleApprove(row)}
              className="h-8 px-2"
              title="Approve"
            >
              <Check className="w-3 h-3" />
            </Button>
          )}
          {row.status === "pending" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleReject(row)}
              className="h-8 px-2"
              title="Reject"
            >
              <X className="w-3 h-3" />
            </Button>
          )}
          <Button
            variant="destructive"
            size="sm"
            onClick={() => handleDelete(row)}
            className="h-8 px-2"
            title="Delete"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      ),
      width: "160px",
    },
  ];

  const handlePageChange = (page: number) => setCurrentPage(page);
  const handlePerRowsChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  return (
    <Card className="@container/card">
      <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <CardTitle>Club Requests</CardTitle>
          <CardDescription>Clubs members couldn&apos;t find and asked to be added</CardDescription>
        </div>
        <div className="flex items-center gap-1">
          {STATUS_TABS.map((tab) => (
            <Button
              key={tab.value}
              size="sm"
              variant={status === tab.value ? "default" : "outline"}
              onClick={() => {
                setStatus(tab.value);
                setCurrentPage(1);
              }}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="border-1 border-gray-300 rounded-xl overflow-hidden">
          <DataTable
            columns={columns}
            data={data}
            progressPending={loading}
            pagination
            paginationServer
            paginationTotalRows={totalRows}
            paginationDefaultPage={currentPage}
            onChangePage={handlePageChange}
            onChangeRowsPerPage={handlePerRowsChange}
            highlightOnHover
          />
        </div>
      </CardContent>
    </Card>
  );
}
