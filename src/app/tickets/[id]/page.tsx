"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { NotificationData, PriorityKey, StatusKey } from '../../../types/type';
import { deleteTicket, fetchTicketById, fetchTickets, updateTicket } from '@/app/api/api';
import Notification from '@/components/Notification';


const statusOptions = [
    { value: 'OPEN', label: 'Open', className: 'bg-blue-100 text-blue-700 border border-blue-200' },
    { value: 'IN_PROGRESS', label: 'In Progress', className: 'bg-yellow-100 text-yellow-700 border border-yellow-200' },
    { value: 'RESOLVED', label: 'Resolved', className: 'bg-green-100 text-green-700 border border-green-200' },
    { value: 'CLOSED', label: 'Closed', className: 'bg-gray-100 text-gray-700 border border-gray-200' }
];

const priorityConfig = {
  URGENT: {
    label: "URGENT",
    className: "bg-red-100 text-red-700 border border-red-200"
  },
  HIGH: {
    label: "HIGH", 
    className: "bg-orange-100 text-orange-700 border border-orange-200"
  },
  MEDIUM: {
    label: "MEDIUM",
    className: "bg-yellow-100 text-yellow-700 border border-yellow-200"
  },
  LOW: {
    label: "LOW",
    className: "bg-green-100 text-green-700 border border-green-200"
  }
};


const statusConfig: Record<StatusKey, { label: string; className: string }> = {
  OPEN: {
    label: "OPEN",
    className: "bg-blue-100 text-blue-700 border border-blue-200"
  },
  IN_PROGRESS: {
    label: "IN PROGRESS", 
    className: "bg-yellow-100 text-yellow-700 border border-yellow-200"
  },
  RESOLVED: {
    label: "RESOLVED",
    className: "bg-green-100 text-green-700 border border-green-200"
  },
  CLOSED: {
    label: "CLOSED",
    className: "bg-gray-100 text-gray-700 border border-gray-200"
  }
};

export default function TicketDetail({ params }: { params: { id: string } }) {
  const pathname = usePathname();
  const ticketId = pathname.split('/').pop() || '';

  const router = useRouter();
  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTicket, setEditedTicket] = useState<any>(null);
  console.log("🚀 ~ TicketDetail ~ editedTicket:", editedTicket)

  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [notification, setNotification] = useState<NotificationData>({ 
    type: null, 
    message: '' 
});

const dismissNotification = () => {
  setNotification({ type: null, message: '' });
};


  useEffect(() => {
    // Simulate API call to fetch ticket data
    const fetchTicket = async () => {
      setLoading(true);
      try {
        // In a real app, fetch from API: const response = await fetch(`/api/tickets/${params.id}`);
        const foundTicket = await fetchTicketById(+ticketId);
        console.log("🚀 ~ fetchTicket ~ foundTicket:", foundTicket)

        if (foundTicket) {
          setTicket(foundTicket);
          setEditedTicket(JSON.parse(JSON.stringify(foundTicket))); // Deep copy
        } else {
          // Handle ticket not found
          console.error("Ticket not found");
        }
      } catch (error) {
        console.error("Error fetching ticket:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchTicket();
  }, [ticketId]);

  const handleStatusChange = (status: string) => {
    // In a real app, send API request to update status
    setTicket({ ...ticket, status });
    setShowStatusDropdown(false);
    // You would add API call here: await fetch(`/api/tickets/${ticket.id}`, { method: "PATCH", body: JSON.stringify({status}) });
  };

//   const handleSaveEdit = async () => {
//     // In a real app, send API request to update ticket
//     console.log("🚀 ~ handleSaveEdit ~ editedTicket:", editedTicket)
//     const updatedTicket = await updateTicket(editedTicket.id, editedTicket);
//     console.log("🚀 ~ handleSaveEdit ~ updatedTicket:", updatedTicket)
//     setTicket(updatedTicket);
//     setEditedTicket(JSON.parse(JSON.stringify(updatedTicket)));
//     setIsEditing(false);

//   };

    const handleSaveEdit = async () => {
    // Validate form before submission
    // const errors: string[] = [];
    
    // // Validate title
    // if (!editedTicket.title.trim()) {
    //     errors.push('Title is required');
    // } else if (editedTicket.title.length < 5) {
    //     errors.push('Title must be at least 5 characters long');
    // }
    
    // // Validate description
    // if (!editedTicket.description.trim()) {
    //     errors.push('Description is required');
    // } else if (editedTicket.description.length > 5000) {
    //     errors.push('Description cannot exceed 5000 characters');
    // }
    
    // // If there are validation errors, show them and don't submit
    // if (errors.length > 0) {
    //     setNotification({
    //     type: 'error',
    //     message: errors
    //     });
    //     return;
    // }
    
    try {
        // Clear any previous notifications
        setNotification({ type: null, message: '' });
        
        // Call the API to update the ticket
        const updatedTicket = await updateTicket(editedTicket.id, editedTicket);
        console.log("🚀 ~ handleSaveEdit ~ editedTicket:", editedTicket)
        console.log("🚀 ~ handleSaveEdit ~ updatedTicket:", updatedTicket)
        
        // Update local state with the returned ticket data
        setTicket(updatedTicket);
        setEditedTicket(JSON.parse(JSON.stringify(updatedTicket)));
        
        // Exit edit mode
        setIsEditing(false);
        
        // Show success notification
        setNotification({
        type: 'success',
        message: 'Ticket updated successfully!'
        });
        
        // Optionally hide success message after a few seconds
        setTimeout(() => {
        setNotification({ type: null, message: '' });
        }, 1000);
        
    } catch (error: any) {
        console.error("Error updating ticket:", error);
        
        // Handle API error responses
        if (error.response && error.response.data) {
        const errorData = error.response.data;
        
        if (Array.isArray(errorData.message)) {
            setNotification({
            type: 'error',
            message: errorData.message
            });
        } else if (typeof errorData.message === 'string') {
            setNotification({
            type: 'error',
            message: errorData.message
            });
        } else {
            setNotification({
            type: 'error',
            message: `Error: ${errorData.error || 'Unknown error'} (${errorData.statusCode || 500})`
            });
        }
        } else {
        setNotification({
            type: 'error',
            message: error.message || 'There was an error updating the ticket. Please try again.'
        });
        }
    }
    };

  const handleCancelEdit = () => {
    setEditedTicket(JSON.parse(JSON.stringify(ticket))); // Reset to original
    setIsEditing(false);
  };

const handleDeleteTicket = async () => {
    try {
        await deleteTicket(ticket.id);

      router.push("/tickets");
    } catch (error) {
      console.error("Error deleting ticket:", error);
      alert("Failed to delete ticket. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Ticket not found</h1>
          <p className="text-gray-600 mb-4">The ticket you're looking for doesn't exist or has been removed.</p>
          <Link href="/tickets">
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
              Return to Tickets
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Breadcrumb navigation */}
        <div className="flex items-center mb-6 text-sm">
          <Link href="/tickets" className="text-blue-600 hover:text-blue-800">
            Tickets
          </Link>
          <svg className="w-3 h-3 mx-2 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
          <span className="text-gray-600">Ticket #{ticket.id}</span>
        </div>
        <Notification
            type={notification.type}
            message={notification.message}
            onDismiss={dismissNotification}
        />
        {/* Ticket Header */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-start justify-between mb-4 gap-2">
            {/* Title and badges */}
            <div className="flex-1">
              {isEditing ? (
                <input
                  type="text"
                  value={editedTicket.title}
                  onChange={(e) => setEditedTicket({...editedTicket, title: e.target.value})}
                  className="w-full text-xl text-black mb-2 border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <div className="flex items-center flex-wrap gap-3">
                  <h1 className="text-xl font-bold text-gray-900">{ticket.title}</h1>
                  <span className={`px-2 py-1 text-xs font-medium rounded ${statusConfig[ticket.status as StatusKey].className}`}>
                    {statusConfig[ticket.status as StatusKey].label}
                  </span>
                  <span className={`px-2 py-1 text-xs font-medium rounded ${priorityConfig[ticket.priority as PriorityKey].className}`}>
                    {priorityConfig[ticket.priority as PriorityKey].label}
                  </span>
                </div>
              )}
              
              {/* Ticket metadata */}
              <div className="mt-2 text-sm text-gray-500">
                <div className="flex items-center gap-4">
                  <div>
                    <span className="font-medium text-gray-700">Created:</span> {ticket.createdAt}
                  </div>
                  {ticket.updatedAt && (
                    <div>
                      <span className="font-medium text-gray-700">Updated:</span> {ticket.updatedAt}
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3">
              {!isEditing ? (
                <>
                  {/* Status update dropdown */}
                  {/* <div className="relative">
                    <button 
                        onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                        className="px-3 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
                    >
                        Change Status
                        <svg className="w-4 h-4 ml-1 inline" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                    
                    {showStatusDropdown && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                        {(Object.keys(statusConfig) as StatusKey[]).map(status => (
                            <button
                            key={status}
                            onClick={() => handleStatusChange(status)}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                            <span className={`inline-block w-2 h-2 rounded-full mr-2 ${status === 'OPEN' ? 'bg-blue-500' : status === 'IN_PROGRESS' ? 'bg-yellow-500' : status === 'RESOLVED' ? 'bg-green-500' : 'bg-gray-500'}`}></span>
                            {statusConfig[status].label}
                            </button>
                        ))}
                        </div>
                    )}
                    </div> */}
                  
                  {/* Edit button */}
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="px-3 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
                  >
                    <svg className="w-4 h-4 inline mr-1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                    Edit
                  </button>
                  
                  {/* Delete button */}
                  <button 
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-3 py-2 bg-white border border-red-300 rounded-md text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none"
                  >
                    <svg className="w-4 h-4 inline mr-1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    Delete
                  </button>
                </>
              ) : (
                <>
                  {/* Save button */}
                  <button 
                    onClick={handleSaveEdit}
                    className="px-3 py-2 bg-blue-600 rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none"
                  >
                    Save Changes
                  </button>
                  
                  {/* Cancel button */}
                  <button 
                    onClick={handleCancelEdit}
                    className="px-3 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
          
          {/* Description */}
          <div className="mt-4">
            <h2 className="text-sm font-medium text-gray-900 mb-2">Description</h2>
            {isEditing ? (
              <textarea
                value={editedTicket.description}
                onChange={(e) => setEditedTicket({...editedTicket, description: e.target.value})}
                rows={5}
                className="w-full border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
              />
            ) : (
              <div className="bg-gray-50 p-4 rounded-md text-gray-700">
                {ticket.description}
              </div>
            )}
          </div>

          {/* {isEditing && (
            <div className="mt-4">
              <h2 className="text-sm font-medium text-gray-900 mb-2">Priority</h2>
              <select
                value={editedTicket.priority}
                onChange={(e) => setEditedTicket({...editedTicket, priority: e.target.value})}
                className="w-full border border-gray-300 text-black rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          )} */}

            {isEditing && (
                <>
                    {/* Priority dropdown */}
                    <div className="mt-4">
                    <h2 className="text-sm font-medium text-gray-900 mb-2">Priority</h2>
                    <select
                        value={editedTicket.priority}
                        onChange={(e) => setEditedTicket({...editedTicket, priority: e.target.value})}
                        className="w-full border border-gray-300 text-black rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="URGENT">Urgent</option>
                    </select>
                    </div>
                    
                    {/* Status dropdown */}
                    <div className="mt-4">
                    <h2 className="text-sm font-medium text-gray-900 mb-2">Status</h2>
                    <select
                        value={editedTicket.status}
                        onChange={(e) => setEditedTicket({...editedTicket, status: e.target.value})}
                        className="w-full border border-gray-300 text-black rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {(Object.keys(statusConfig) as StatusKey[]).map(status => (
                        <option key={status} value={status}>
                            {statusConfig[status].label}
                        </option>
                        ))}
                    </select>
                    </div>
                </>
            )}
        </div>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-gray-50 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Delete Ticket</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete this ticket? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 bg-gray-100 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-200 focus:outline-none"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteTicket}
                className="px-4 py-2 bg-red-600 rounded-md text-sm font-medium text-white hover:bg-red-700 focus:outline-none"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}