export type PriorityKey = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type StatusKey = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type SortField = "createdAt" | "updatedAt" | "priority" | "status" | "title";
export type SortOrder = "asc" | "desc";
export type NotificationType = 'success' | 'error' | null;

export interface Ticket {
  id: number
  title: string
  description: string
  status: StatusKey
  priority: PriorityKey
  createdAt: string
  updatedAt: string
}

export interface CreateTicketData {
  title: string
  description: string
  priority: PriorityKey
}

export interface UpdateTicketData {
  title?: string
  description?: string
  status?: StatusKey
  priority?: PriorityKey
}

export interface TicketFilters {
  status?: StatusKey
  priority?: PriorityKey
  search?: string
  sortBy?: SortField
  sortOrder?: SortOrder
  page?: number
  limit?: number
}

export type NotificationData = {
  type: NotificationType;
  message: string | string[];
};
