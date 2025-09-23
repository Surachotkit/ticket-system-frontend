"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { StatusKey, PriorityKey, Ticket } from "@/types/type";
import { fetchTickets } from "../api/api";

const priorityConfig = {
  URGENT: {
    label: "URGENT",
    className: "bg-red-100 text-red-700 border border-red-200",
  },
  HIGH: {
    label: "HIGH",
    className: "bg-orange-100 text-orange-700 border border-orange-200",
  },
  MEDIUM: {
    label: "MEDIUM",
    className: "bg-yellow-100 text-yellow-700 border border-yellow-200",
  },
  LOW: {
    label: "LOW",
    className: "bg-green-100 text-green-700 border border-green-200",
  },
};

const statusConfig = {
  OPEN: {
    label: "OPEN",
    className: "bg-blue-100 text-blue-700 border border-blue-200",
  },
  IN_PROGRESS: {
    label: "IN PROGRESS",
    className: "bg-yellow-100 text-yellow-700 border border-yellow-200",
  },
  RESOLVED: {
    label: "RESOLVED",
    className: "bg-green-100 text-green-700 border border-green-200",
  },
  CLOSED: {
    label: "CLOSED",
    className: "bg-gray-100 text-gray-700 border border-gray-200",
  },
};

export default function SupportTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [page, setPage] = useState<{
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  }>({
    page: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [priorityFilter, setPriorityFilter] = useState("All Priority");
  const [sortBy, setSortBy] = useState("Sort");
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);

  const getFilteredTickets = () => {
    // Clone tickets array to avoid modifying the original data
    let filteredResult = [...tickets];

    // Apply search filter
    if (searchTerm.trim() !== "") {
      filteredResult = filteredResult.filter(
        (ticket) =>
          ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          ticket.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== "All Status") {
      filteredResult = filteredResult.filter(
        (ticket) => ticket.status === statusFilter
      );
    }

    // Apply priority filter
    if (priorityFilter !== "All Priority") {
      filteredResult = filteredResult.filter(
        (ticket) => ticket.priority === priorityFilter
      );
    }

    // Apply sorting
    if (sortBy !== "Sort") {
      filteredResult = [...filteredResult].sort((a, b) => {
        switch (sortBy) {
          case "Date Created (Newest)":
            // Assuming createdAt is a string date in format DD/MM/YYYY
            const dateA = new Date(a.createdAt.split("/").reverse().join("-"));
            const dateB = new Date(b.createdAt.split("/").reverse().join("-"));
            return dateB.getTime() - dateA.getTime();

          case "Date Created (Oldest)":
            const dateC = new Date(a.createdAt.split("/").reverse().join("-"));
            const dateD = new Date(b.createdAt.split("/").reverse().join("-"));
            return dateC.getTime() - dateD.getTime();

          case "Priority (High to Low)":
            const priorityOrder = { URGENT: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
            return (
              priorityOrder[b.priority as PriorityKey] -
              priorityOrder[a.priority as PriorityKey]
            );

          case "Priority (Low to High)":
            const priorityOrderReverse = {
              URGENT: 4,
              HIGH: 3,
              MEDIUM: 2,
              LOW: 1,
            };
            return (
              priorityOrderReverse[a.priority as PriorityKey] -
              priorityOrderReverse[b.priority as PriorityKey]
            );

          default:
            return 0;
        }
      });
    }

    return filteredResult;
  };

  const filteredTickets = getFilteredTickets();

  const StatusDropdown = () => (
    <div className="relative">
      <button
        onClick={() => setShowStatusDropdown(!showStatusDropdown)}
        className="flex items-center justify-between w-32 px-3 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <span>{statusFilter}</span>
        <svg
          className="w-4 h-4 ml-1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      {showStatusDropdown && (
        <div className="absolute z-10 w-40 mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
          {["All Status", "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map(
            (status) => (
              <button
                key={status}
                onClick={() => {
                  setStatusFilter(status);
                  setShowStatusDropdown(false);
                }}
                className="block w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-100"
              >
                {status}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );

  const PriorityDropdown = () => (
    <div className="relative">
      <button
        onClick={() => setShowPriorityDropdown(!showPriorityDropdown)}
        className="flex items-center justify-between w-32 px-3 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <span>{priorityFilter}</span>
        <svg
          className="w-4 h-4 ml-1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      {showPriorityDropdown && (
        <div className="absolute z-10 w-40 mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
          {["All Priority", "URGENT", "HIGH", "MEDIUM", "LOW"].map(
            (priority) => (
              <button
                key={priority}
                onClick={() => {
                  setPriorityFilter(priority);
                  setShowPriorityDropdown(false);
                }}
                className="block w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-100"
              >
                {priority}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );

  const SortDropdown = () => (
    <div className="relative">
      <button
        onClick={() => setShowSortDropdown(!showSortDropdown)}
        className="flex items-center justify-between px-3 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <svg
          className="w-4 h-4 mr-2"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z"
            clipRule="evenodd"
          />
        </svg>
        <span>{sortBy}</span>
        <svg
          className="w-4 h-4 ml-1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      {showSortDropdown && (
        <div className="absolute z-10 w-48 mt-1 bg-white border border-gray-300 rounded-md shadow-lg right-0">
          {[
            "Sort",
            "Date Created (Newest)",
            "Date Created (Oldest)",
            "Priority (High to Low)",
            "Priority (Low to High)",
          ].map((sort) => (
            <button
              key={sort}
              onClick={() => {
                setSortBy(sort);
                setShowSortDropdown(false);
              }}
              className="block w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-100"
            >
              {sort}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const getTickets = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);

      // เรียกใช้ fetchTickets() พร้อมส่ง page
      const response = await fetchTickets(page, pageSize);

      if (response.data && response.page) {
        setTickets(response.data);
        setPage(response.page);
      } else {
        setTickets(response);
      }

      setError(null);
    } catch (err) {
      console.error("Error fetching tickets:", err);
      setError("Failed to load tickets. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentPage > 0) {
      getTickets(currentPage);
    }
  }, [currentPage]);

  const Pagination = () => (
    <div className="flex items-center justify-center space-x-1">
      <button
        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
        disabled={currentPage === 1}
        className="px-3 py-1 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
      >
        Previous
      </button>

      {/* Generate page buttons */}
      {[...Array(page.totalPages)].map((_, i) => (
        <button
          key={i}
          onClick={() => setCurrentPage(i + 1)}
          className={`px-3 py-1 rounded text-sm font-medium cursor-pointer ${
            currentPage === i + 1
              ? "bg-blue-600 text-white"
              : "border border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
        >
          {i + 1}
        </button>
      ))}

      <button
        onClick={() =>
          setCurrentPage((prev) => Math.min(prev + 1, page.totalPages))
        }
        disabled={currentPage === page.totalPages}
        className="px-3 py-1 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
      >
        Next
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Support Tickets
            </h1>
            <p className="text-gray-600 mt-1">
              Manage and track customer support requests
            </p>
          </div>
          <Link href="/tickets/create">
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center">
              <svg
                className="w-4 h-4 mr-2"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                  clipRule="evenodd"
                />
              </svg>
              Create Ticket
            </button>
          </Link>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-4 mb-6">
          {/* Search */}
          <div className="flex-1 relative">
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              />
            </svg>
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-black border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filters */}
          <StatusDropdown />
          <PriorityDropdown />
          <SortDropdown />
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600">
            {/* Showing {tickets.length} of {meta.totalCount} tickets */}
            Showing {filteredTickets.length} of {page.totalCount} tickets
            {(searchTerm ||
              statusFilter !== "All Status" ||
              priorityFilter !== "All Priority") &&
              " (filtered)"}
          </p>

          {/* ถ้าไม่มีการ filter และมีข้อมูลให้แสดง pagination */}
          {!loading &&
            !error &&
            !searchTerm &&
            statusFilter === "All Status" &&
            priorityFilter === "All Priority" &&
            filteredTickets.length > 0 && <Pagination />}
        </div>

        {/* Tickets List */}
        <div className="flex flex-col space-y-4">
          {filteredTickets.map((ticket) => (
            <Link href={`/tickets/${ticket.id}`} key={ticket.id}>
              <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-medium text-gray-900 hover:text-blue-600 cursor-pointer">
                        {ticket.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded ${
                            statusConfig[ticket.status as StatusKey].className
                          }`}
                        >
                          {statusConfig[ticket.status as StatusKey].label}
                        </span>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded ${
                            priorityConfig[ticket.priority as PriorityKey]
                              .className
                          }`}
                        >
                          {priorityConfig[ticket.priority as PriorityKey].label}
                        </span>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {ticket.description}
                    </p>
                  </div>
                  <div className="ml-6 flex flex-col items-end">
                    <span className="text-sm font-medium text-gray-900">
                      #{ticket.id}
                    </span>
                    <span className="text-xs text-gray-500 mt-1">
                      {ticket.createdAt}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Empty State */}
        {filteredTickets.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg
                className="mx-auto h-12 w-12"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No tickets found
            </h3>
            <p className="text-gray-500">
              Try adjusting your search or filter criteria
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
