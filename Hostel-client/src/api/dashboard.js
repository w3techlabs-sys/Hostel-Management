import API from "./axios";

export const fetchRoomsApi = async () => {
  const response = await API.get("/rooms");
  return response.data || [];
};

export const fetchInvoicesApi = async (role) => {
  const response =
    role === "student"
      ? await API.get("/invoices/my")
      : await API.get("/invoices");

  return response.data || [];
};

export const fetchComplaintsApi = async (role) => {
  const response =
    role === "student"
      ? await API.get("/complaints/my")
      : await API.get("/complaints");

  return response.data || [];
};

export const fetchStaffApi = async (role) => {
  if (role !== "admin" && role !== "staff") return [];

  const response = await API.get("/complaints/staff");
  return response.data || [];
};

export const deleteRoomApi = async (roomId) => {
  return API.delete(`/rooms/${roomId}`);
};

export const checkInApi = async (roomId, email) => {
  return API.post(`/rooms/${roomId}/check-in`, { email });
};

export const checkOutApi = async (email) => {
  return API.post("/rooms/check-out", { email });
};

export const createInvoiceOrderApi = async (invoiceId) => {
  return API.post(`/invoices/${invoiceId}/create-order`);
};

export const verifyInvoicePaymentApi = async (
  invoiceId,
  paymentResponse
) => {
  return API.post(`/invoices/${invoiceId}/verify-payment`, {
    razorpay_payment_id:
      paymentResponse.razorpay_payment_id,
    razorpay_order_id:
      paymentResponse.razorpay_order_id,
    razorpay_signature:
      paymentResponse.razorpay_signature,
  });
};