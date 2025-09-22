"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { NotificationData, PriorityKey, StatusKey } from "@/types/type";
import { createTicket } from "@/app/api/api";
import Notification from "@/components/Notification";

export default function CreateTicket() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "MEDIUM" as PriorityKey,
    status: "OPEN" as StatusKey,
  });
  const [errors, setErrors] = useState({
    title: "",
    description: "",
  });

  const [notification, setNotification] = useState<NotificationData>({
    type: null,
    message: "",
  });

  const dismissNotification = () => {
    setNotification({ type: null, message: "" });
  };

  const statusOptions = [
    {
      value: "OPEN",
      label: "Open",
      className: "bg-blue-100 text-blue-700 border border-blue-200",
    },
    {
      value: "IN_PROGRESS",
      label: "In Progress",
      className: "bg-yellow-100 text-yellow-700 border border-yellow-200",
    },
    {
      value: "RESOLVED",
      label: "Resolved",
      className: "bg-green-100 text-green-700 border border-green-200",
    },
    {
      value: "CLOSED",
      label: "Closed",
      className: "bg-gray-100 text-gray-700 border border-gray-200",
    },
  ];

  const priorityOptions = [
    {
      value: "LOW",
      label: "Low",
      className: "bg-green-100 text-green-700 border border-green-200",
    },
    {
      value: "MEDIUM",
      label: "Medium",
      className: "bg-yellow-100 text-yellow-700 border border-yellow-200",
    },
    {
      value: "HIGH",
      label: "High",
      className: "bg-orange-100 text-orange-700 border border-orange-200",
    },
    {
      value: "URGENT",
      label: "Urgent",
      className: "bg-red-100 text-red-700 border border-red-200",
    },
  ];

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    // Clear error when user types
    if (errors[name as keyof typeof errors]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }

    // Hide notification when user starts typing again
    if (notification.type) {
      setNotification({ type: null, message: "" });
    }
  };

  const validateForm = () => {
    const newErrors = {
      title: "",
      description: "",
    };
    let isValid = true;

    // Title validation - required, length, format
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
      isValid = false;
    } else if (formData.title.length < 5) {
      newErrors.title = "Title must be at least 5 characters";
      isValid = false;
    } else if (formData.title.length > 100) {
      newErrors.title = "Title must be less than 100 characters";
      isValid = false;
    }

    // Description validation - required, length
    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
      isValid = false;
    } else if (formData.description.length < 10) {
      newErrors.description = "Description must be at least 10 characters";
      isValid = false;
    } else if (formData.description.length > 5000) {
      newErrors.description = "Description must be less than 5000 characters";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    // Perform validation on blur
    if (name === "title") {
      if (!value.trim()) {
        setErrors((prev) => ({ ...prev, title: "Title is required" }));
      } else if (value.length < 5) {
        setErrors((prev) => ({
          ...prev,
          title: "Title must be at least 5 characters",
        }));
      } else if (value.length > 100) {
        setErrors((prev) => ({
          ...prev,
          title: "Title must be less than 100 characters",
        }));
      }
    } else if (name === "description") {
      if (!value.trim()) {
        setErrors((prev) => ({
          ...prev,
          description: "Description is required",
        }));
      } else if (value.length < 10) {
        setErrors((prev) => ({
          ...prev,
          description: "Description must be at least 10 characters",
        }));
      } else if (value.length > 2000) {
        setErrors((prev) => ({
          ...prev,
          description: "Description must be less than 5000 characters",
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // if (!validateForm()) {
    //   setNotification({
    //     type: 'error',
    //     message: 'Please fix the errors in the form before submitting.'
    //   });
    //   return;
    // }

    setIsSubmitting(true);
    setNotification({ type: null, message: "" });

    try {
      const newTicket = await createTicket(formData);

      setNotification({
        type: "success",
        message: "Ticket created successfully! Redirecting to tickets list...",
      });

      setTimeout(() => {
        router.push("/tickets");
        router.refresh(); // refresh ข้อมูลบนหน้า
      }, 1000);
    } catch (error: any) {

      if (error.response && error.response.data) {
        const errorData = error.response.data;

        if (Array.isArray(errorData.message)) {
          setNotification({
            type: "error",
            message: errorData.message,
          });
        }
        else if (typeof errorData.message === "string") {
          setNotification({
            type: "error",
            message: errorData.message,
          });
        }
        else {
          setNotification({
            type: "error",
            message: `Error: ${errorData.error || "Unknown error"} (${
              errorData.statusCode || 500
            })`,
          });
        }
      } else {
        setNotification({
          type: "error",
          message:
            error.message ||
            "There was an error creating the ticket. Please try again.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center mb-6 text-sm">
          <Link href="/tickets" className="text-blue-600 hover:text-blue-800">
            Tickets
          </Link>
          <svg
            className="w-3 h-3 mx-2 text-gray-400"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
              clipRule="evenodd"
            />
          </svg>
          <span className="text-gray-600">Create Ticket</span>
        </div>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Create Support Ticket
          </h1>
          <p className="text-gray-600 mt-1">
            Fill out the form below to submit a new support ticket
          </p>
        </div>

        {/* Notification */}
        <Notification
          type={notification.type}
          message={notification.message}
          onDismiss={dismissNotification}
        />

        {/* Form */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <form onSubmit={handleSubmit}>
            {/* Title */}
            <div className="mb-4">
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                // onBlur={handleBlur}
                placeholder="Brief summary of the issue"
                className={`w-full p-2 border text-black ${
                  errors.title ? "border-red-500" : "border-gray-300"
                } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title}</p>
              )}
              {/* <p className="mt-1 text-xs text-gray-500">
                Between 5 and 100 characters
              </p> */}
            </div>

            {/* Description */}
            <div className="mb-4">
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                // onBlur={handleBlur}
                rows={5}
                placeholder="Detailed description of the issue"
                className={`w-full p-2 border text-black ${
                  errors.description ? "border-red-500" : "border-gray-300"
                } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
              {/* <span className='text-xs text-gray-500 flex justify-end'>{formData.description.length} / 2000</span> */}

              {/* {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                )} */}
              {/* <p className="mt-1 text-xs text-gray-500 flex justify-between">
                <span>Between 10 and 2000 characters</span>
                              {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                )}
                <span>{formData.description.length} / 2000</span>
              </p> */}

              <div className="mt-1 text-xs flex justify-between">
                {errors.description ? (
                  <span className="text-sm text-red-600">
                    {errors.description}
                  </span>
                ) : (
                  <span className="text-gray-500">&nbsp;</span>
                )}
                <span className="text-gray-500">
                  {formData.description.length} / 5000
                </span>
              </div>
            </div>

            {/* Priority */}
            <div className="mb-6">
              <label
                htmlFor="priority"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Priority
              </label>
              <div className="relative">
                <select
                  id="priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 text-black rounded-md appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {priorityOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg
                    className="h-5 w-5 text-gray-400"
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
                </div>
              </div>

              <div className="mb-6 pt-2">
                <label
                  htmlFor="status"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Status
                </label>
                <div className="relative">
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full p-2 border border-gray-300 text-black rounded-md appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <svg
                      className="h-5 w-5 text-gray-400"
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
                  </div>
                </div>
              </div>
            </div>

            {/* Form actions */}
            <div className="flex justify-end space-x-3">
              <Link href="/tickets">
                <button
                  type="button"
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
                >
                  Cancel
                </button>
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-4 py-2 bg-blue-600 rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none ${
                  isSubmitting ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Creating...
                  </div>
                ) : (
                  "Create Ticket"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
