import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
  headers: {
    "Content-Type": "application/json",
  },
});

export const fetchTickets = async (page: number, pageSize: number) => {
  const response = await api.get("/tickets", {
    params: { page, pageSize },
  });
  return response.data;
};

export const fetchTicketById = async (id: number) => {
  const response = await api.get(`/tickets/${id}`);
  return response.data;
};

export const createTicket = async (ticketData: any) => {
  const response = await api.post("/tickets", ticketData);
  return response.data;
};

export const updateTicket = async (id: number, ticketData: any) => {
  const { id: ticketId, createdAt, updatedAt, ...dataToUpdate } = ticketData;
  const response = await api.patch(`/tickets/${id}`, dataToUpdate);
  return response.data;
};

export const deleteTicket = async (id: number) => {
  const response = await api.delete(`/tickets/${id}`);
  return response.data;
};

export default api;
