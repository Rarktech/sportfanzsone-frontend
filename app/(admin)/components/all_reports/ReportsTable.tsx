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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Check, X, Trash2, ShieldAlert, ExternalLink } from "lucide-react";
import Swal from "sweetalert2";
import clientFetcher from "@/lib/clientFetcher";

const STATUS_TABS = [
  { value: "pending", label: "Pending" },
  { value: "dismissed", label: "Dismissed" },
  { value: "resolved", label: "Resolved" },
  { value: "", label: "All" },
];

const CATEGORY_LABELS: Record<string, string> = {
  spam: "Spam",
  harassment: "Harassment/Bullying",
  hate_speech: "Hate Speech",
  inappropriate_content: "Inappropriate/Explicit Content",
  misinformation: "Misinformation",
  other: "Other",
};

interface ReportedUser {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  profileImageUrl: string;
}

interface Report {
  id: string;
  targetType: "post" | "comment";
  targetId: string;
  category: string;
  description: string | null;
  status: "pending" | "dismissed" | "resolved";
  contentDeleted: boolean;
  userWarned: boolean;
  createdAt: string;
  reviewedAt: string | null;
  reporter: ReportedUser | null;
  reviewedByAdmin: ReportedUser | null;
  content: {
    id: string;
    title: string | null;
    text: string | null;
    exists: boolean;
    author: ReportedUser | null;
    postId?: string;
  } | null;
}

interface ApiResponse {
  reports: Report[];
  totalReports: number;
  currentPage: number;
  totalPages: number;
}

export function ReportsTable() {
  const [data, setData] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [status, setStatus] = useState("pending");
  const [category, setCategory] = useState("");
  const [totalRows, setTotalRows] = useState(0);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const fetchReports = useCallback(
    async (page: number, statusFilter: string, categoryFilter: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(perPage),
        });
        if (statusFilter) params.set("status", statusFilter);
        if (categoryFilter) params.set("category", categoryFilter);

        const result: ApiResponse = await clientFetcher(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/all_reports?${params.toString()}`,
          "GET"
        );

        setData(result.reports);
        setTotalRows(result.totalReports);
      } catch (error) {
        console.error("Error fetching reports:", error);
        setData([]);
      } finally {
        setLoading(false);
      }
    },
    [perPage]
  );

  useEffect(() => {
    fetchReports(currentPage, status, category);
  }, [currentPage, perPage, status, category, fetchReports]);

  const refresh = () => fetchReports(currentPage, status, category);

  const handleDismiss = async (report: Report) => {
    const result = await Swal.fire({
      title: "Dismiss Report",
      text: "This report will be marked as not actionable. The content stays up.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Dismiss",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    try {
      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/dismiss_report/${report.id}`,
        "PUT"
      );
      Swal.fire("Dismissed", "The report has been dismissed.", "success");
      refresh();
    } catch (error) {
      console.error("Error dismissing report:", error);
      Swal.fire("Error!", "Failed to dismiss report.", "error");
    }
  };

  const handleResolve = async (report: Report) => {
    const result = await Swal.fire({
      title: "Leave Content Up",
      text: "The content will stay as-is and this report will be marked reviewed.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Mark Reviewed",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    try {
      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/resolve_report/${report.id}`,
        "PUT"
      );
      Swal.fire("Reviewed", "The report has been marked reviewed.", "success");
      refresh();
    } catch (error) {
      console.error("Error resolving report:", error);
      Swal.fire("Error!", "Failed to update report.", "error");
    }
  };

  const handleDeleteContent = async (report: Report) => {
    const result = await Swal.fire({
      title: `Delete ${report.targetType === "post" ? "Post" : "Comment"}`,
      text: "This will permanently remove the reported content. This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    try {
      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/delete_reported_content/${report.id}`,
        "DELETE"
      );
      Swal.fire("Deleted!", "The content has been removed.", "success");
      refresh();
    } catch (error) {
      console.error("Error deleting reported content:", error);
      Swal.fire("Error!", "Failed to delete content.", "error");
    }
  };

  const handleWarnUser = async (report: Report) => {
    const { value: warningMessage } = await Swal.fire({
      title: "Warn User",
      input: "textarea",
      inputLabel: "This message is sent to the user via notification and email",
      inputPlaceholder: "Explain what community guideline was violated...",
      showCancelButton: true,
      confirmButtonText: "Send Warning",
      cancelButtonText: "Cancel",
      inputValidator: (value) => {
        if (!value?.trim()) return "A warning message is required";
      },
    });
    if (!warningMessage) return;

    try {
      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/warn_reported_user/${report.id}`,
        "POST",
        { warningMessage }
      );
      Swal.fire("Warning Sent", "The user has been notified and emailed.", "success");
      refresh();
    } catch (error) {
      console.error("Error warning user:", error);
      Swal.fire("Error!", "Failed to send warning.", "error");
    }
  };

  const statusBadgeVariant = (s: Report["status"]) => {
    if (s === "pending") return "default";
    if (s === "dismissed") return "secondary";
    return "outline";
  };

  // Lets an admin see the reported content in its real context (thread, surrounding
  // replies, author) instead of judging a report off the text preview alone.
  // A hard-deleted post has no page left to view; a soft-deleted comment's post
  // still exists, so that link stays usable (the comment renders as "[deleted]").
  const getLiveContentUrl = (row: Report): string | null => {
    if (row.targetType === "post") {
      return row.content?.exists ? `/post/${row.targetId}` : null;
    }
    if (!row.content?.postId) return null;
    return `/post/${row.content.postId}?highlightComment=${row.targetId}`;
  };

  const columns: TableColumn<Report>[] = [
    {
      name: "Content",
      cell: (row) => (
        <div
          className="w-full cursor-pointer hover:text-blue-600 transition-colors pr-6"
          onClick={() => {
            setSelectedReport(row);
            setShowPreview(true);
          }}
        >
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs capitalize">
              {row.targetType}
            </Badge>
            {!row.content?.exists && (
              <Badge variant="destructive" className="text-xs">
                Removed
              </Badge>
            )}
          </div>
          <div className="text-xs text-gray-600 truncate mt-1" title={row.content?.text || ""}>
            {row.content?.title || row.content?.text?.substring(0, 60) || "(no content)"}
          </div>
        </div>
      ),
      width: "260px",
    },
    {
      name: "Category",
      cell: (row) => (
        <span className="text-xs">{CATEGORY_LABELS[row.category] || row.category}</span>
      ),
      width: "160px",
    },
    {
      name: "Reporter",
      cell: (row) => (
        <div className="text-xs">
          <div className="font-medium truncate">
            {row.reporter ? `${row.reporter.firstName} ${row.reporter.lastName}` : "Unknown"}
          </div>
          <div className="text-gray-500 truncate">@{row.reporter?.username || "unknown"}</div>
        </div>
      ),
      width: "150px",
    },
    {
      name: "Reported User",
      cell: (row) => (
        <div className="text-xs">
          <div className="font-medium truncate">
            {row.content?.author
              ? `${row.content.author.firstName} ${row.content.author.lastName}`
              : "Unknown"}
          </div>
          <div className="text-gray-500 truncate">
            @{row.content?.author?.username || "unknown"}
          </div>
        </div>
      ),
      width: "150px",
    },
    {
      name: "Status",
      cell: (row) => (
        <div className="flex flex-col gap-1">
          <Badge variant={statusBadgeVariant(row.status)} className="text-xs w-fit capitalize">
            {row.status}
          </Badge>
          {row.contentDeleted && (
            <span className="text-[10px] text-gray-500">Content deleted</span>
          )}
          {row.userWarned && <span className="text-[10px] text-gray-500">User warned</span>}
        </div>
      ),
      width: "130px",
    },
    {
      name: "Date",
      cell: (row) => (
        <div className="text-xs text-gray-600">
          {new Date(row.createdAt).toLocaleDateString()}
        </div>
      ),
      width: "100px",
    },
    {
      name: "Actions",
      cell: (row) => (
        <div className="flex items-center gap-1.5 flex-wrap">
          {getLiveContentUrl(row) && (
            <Button variant="outline" size="sm" className="h-8 px-2" asChild>
              <a
                href={getLiveContentUrl(row)!}
                target="_blank"
                rel="noopener noreferrer"
                title="View live on the site"
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            </Button>
          )}
          {row.status === "pending" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDismiss(row)}
              className="h-8 px-2"
              title="Dismiss report"
            >
              <X className="w-3 h-3" />
            </Button>
          )}
          {row.status === "pending" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleResolve(row)}
              className="h-8 px-2"
              title="Leave content up"
            >
              <Check className="w-3 h-3" />
            </Button>
          )}
          {row.content?.exists && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleDeleteContent(row)}
              className="h-8 px-2"
              title="Delete content"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          )}
          {!row.userWarned && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleWarnUser(row)}
              className="h-8 px-2"
              title="Warn user"
            >
              <ShieldAlert className="w-3 h-3" />
            </Button>
          )}
        </div>
      ),
      width: "220px",
    },
  ];

  const handlePageChange = (page: number) => setCurrentPage(page);
  const handlePerRowsChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const ReportPreviewModal = () => {
    if (!selectedReport || !showPreview) return null;

    return (
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
        onClick={() => setShowPreview(false)}
      >
        <div
          className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Report Details</h2>
              <button
                onClick={() => setShowPreview(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-600">Reported Content</label>
                <p className="text-base mt-1 whitespace-pre-wrap">
                  {selectedReport.content?.text || "(content unavailable)"}
                </p>
                {!selectedReport.content?.exists && (
                  <p className="text-xs text-red-500 mt-1">This content has since been removed.</p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-600">Category</label>
                <p className="text-sm mt-1">
                  {CATEGORY_LABELS[selectedReport.category] || selectedReport.category}
                </p>
              </div>

              {selectedReport.description && (
                <div>
                  <label className="text-sm font-semibold text-gray-600">Reporter Note</label>
                  <p className="text-sm mt-1 whitespace-pre-wrap">{selectedReport.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600">Reported By</label>
                  <p className="text-sm mt-1">
                    {selectedReport.reporter
                      ? `${selectedReport.reporter.firstName} ${selectedReport.reporter.lastName} (@${selectedReport.reporter.username})`
                      : "Unknown"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Content Author</label>
                  <p className="text-sm mt-1">
                    {selectedReport.content?.author
                      ? `${selectedReport.content.author.firstName} ${selectedReport.content.author.lastName} (@${selectedReport.content.author.username})`
                      : "Unknown"}
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-600">Reported On</label>
                <p className="text-sm mt-1">
                  {new Date(selectedReport.createdAt).toLocaleDateString()} at{" "}
                  {new Date(selectedReport.createdAt).toLocaleTimeString()}
                </p>
              </div>
            </div>

            <div className="flex gap-3 mt-6 pt-4 border-t flex-wrap">
              <Button variant="outline" onClick={() => setShowPreview(false)} className="flex-1">
                Close
              </Button>
              {getLiveContentUrl(selectedReport) && (
                <Button variant="outline" className="flex-1" asChild>
                  <a
                    href={getLiveContentUrl(selectedReport)!}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                    View Live
                  </a>
                </Button>
              )}
              {selectedReport.status === "pending" && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowPreview(false);
                    handleDismiss(selectedReport);
                  }}
                  className="flex-1"
                >
                  Dismiss
                </Button>
              )}
              {selectedReport.content?.exists && (
                <Button
                  variant="destructive"
                  onClick={() => {
                    setShowPreview(false);
                    handleDeleteContent(selectedReport);
                  }}
                  className="flex-1"
                >
                  Delete Content
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card className="@container/card">
      <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <CardTitle>Reported Content</CardTitle>
          <CardDescription>Review and moderate reported posts and comments</CardDescription>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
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
          <Select
            value={category || "all"}
            onValueChange={(value) => {
              setCategory(value === "all" ? "" : value);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
      {showPreview && <ReportPreviewModal />}
    </Card>
  );
}
