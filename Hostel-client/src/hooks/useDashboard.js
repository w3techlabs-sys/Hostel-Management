import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const useDashboard = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [staff, setStaff] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [checkInRoom, setCheckInRoom] = useState("");
  const [checkInEmail, setCheckInEmail] = useState("");
  const [checkOutEmail, setCheckOutEmail] = useState("");
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);

  const [messageContacts, setMessageContacts] = useState([]);
  const [contactLoading, setContactLoading] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [newMessageSending, setNewMessageSending] = useState(false);

  const role = user?.role?.toString().trim().toLowerCase();
  const isAdmin = role === "admin";
  const isStaff = role === "staff";
  const isStudent = role === "student";
  const canManageRooms = isAdmin || isStaff;
  const canManageComplaints = isAdmin || isStaff;

  useEffect(() => {
    const stored = localStorage.getItem("user");

    if (!stored) {
      setLoading(false);
      navigate("/");
      return;
    }

    try {
      setUser(JSON.parse(stored));
    } catch (error) {
      console.error("Failed to load stored user:", error);
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setLoading(false);
      navigate("/");
    }
  }, [navigate]);

  const fetchProfile = async () => {
    try {
      const { data } = await API.get("/auth/me");
      if (data?.user) {
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
        return data.user;
      }
    } catch (error) {
      console.error("Profile error:", error);
    }
    return null;
  };

  const updateProfile = async (profileData) => {
    try {
      const { data } = await API.put("/auth/me", profileData);

      if (data?.user) {
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      alert(data?.message || "Profile updated successfully.");
      return data;
    } catch (error) {
      console.error("Update profile error:", error);
      alert(error.response?.data?.message || "Failed to update profile.");
      throw error;
    }
  };

  const fetchRooms = async () => {
    try {
      const { data } = await API.get("/rooms");
      const result = Array.isArray(data) ? data : [];
      setRooms(result);
      return result;
    } catch (error) {
      console.error("Rooms error:", error);
      setRooms([]);
      return [];
    }
  };

  const fetchStudents = async () => {
    if (!canManageRooms) {
      setStudents([]);
      return [];
    }

    try {
      const { data } = await API.get("/users");
      const users = Array.isArray(data) ? data : data?.users || [];
      const result = users.filter(
        (item) => item?.role?.toString().trim().toLowerCase() === "student",
      );
      setStudents(result);
      return result;
    } catch (error) {
      console.error("Students error:", error);
      setStudents([]);
      return [];
    }
  };

  const fetchInvoices = async () => {
    try {
      const { data } = await API.get(isStudent ? "/invoices/my" : "/invoices");
      const result = Array.isArray(data) ? data : [];
      setInvoices(result);
      return result;
    } catch (error) {
      console.error("Invoices error:", error);
      setInvoices([]);
      return [];
    }
  };

  const fetchComplaints = async () => {
    try {
      const { data } = await API.get(
        isStudent ? "/complaints/my" : "/complaints",
      );
      const result = Array.isArray(data) ? data : [];
      setComplaints(result);
      return result;
    } catch (error) {
      console.error("Complaints error:", error);
      setComplaints([]);
      return [];
    }
  };

  const fetchStaff = async () => {
    if (!isAdmin) {
      setStaff([]);
      return [];
    }

    try {
      const { data } = await API.get("/complaints/staff");
      const result = Array.isArray(data) ? data : [];
      setStaff(result);
      return result;
    } catch (error) {
      console.error("Staff error:", error);
      setStaff([]);
      return [];
    }
  };

  const fetchMessageContacts = async () => {
    if (!isAdmin) {
      setMessageContacts([]);
      return [];
    }

    try {
      setContactLoading(true);
      const { data } = await API.get("/messages/contacts");
      const result = Array.isArray(data) ? data : data?.users || [];
      setMessageContacts(result);
      return result;
    } catch (error) {
      console.error("Message contacts error:", error);
      setMessageContacts([]);
      return [];
    } finally {
      setContactLoading(false);
    }
  };

  useEffect(() => {
    if (!role) return;

    const load = async () => {
      setLoading(true);

      try {
        if (isAdmin) {
          await Promise.all([
            fetchRooms(),
            fetchStudents(),
            fetchInvoices(),
            fetchComplaints(),
            fetchStaff(),
            fetchMessageContacts(),
          ]);
        } else if (isStaff) {
          await fetchComplaints();
        } else if (isStudent) {
          await Promise.all([
            fetchProfile(),
            fetchInvoices(),
            fetchComplaints(),
          ]);
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [role]);

  const handleLogout = () => {
    if (!window.confirm("Are you sure you want to logout?")) return;
    localStorage.clear();
    setUser(null);
    navigate("/");
  };

  const handleSendNewMessage = async () => {
    if (!isAdmin) return alert("Only admin can send new messages.");
    if (!selectedContact?._id) return alert("Please select a recipient.");
    if (!newMessage.trim()) return alert("Please enter a message.");

    try {
      setNewMessageSending(true);

      const { data } = await API.post("/messages/send", {
        recipientId: selectedContact._id,
        subject: "",
        message: newMessage.trim(),
        type: "normal",
      });

      alert(data?.message || "Message sent successfully.");
      setNewMessage("");
      setSelectedContact(null);
    } catch (error) {
      console.error("Send message error:", error);
      alert(error.response?.data?.message || "Failed to send message.");
    } finally {
      setNewMessageSending(false);
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!isAdmin) return alert("Only admin can delete rooms.");

    if (
      !roomId ||
      !window.confirm("Are you sure you want to delete this room?")
    ) {
      return;
    }

    try {
      await API.delete(`/rooms/${roomId}`);
      alert("Room deleted successfully.");
      await fetchRooms();
    } catch (error) {
      console.error("Delete room error:", error);
      alert(error.response?.data?.message || "Failed to delete room.");
    }
  };

  const handleCheckIn = async (e) => {
    e.preventDefault();

    if (!canManageRooms) {
      return alert("You do not have permission to check in residents.");
    }

    if (!checkInRoom || !checkInEmail) {
      return alert("Please select a room and enter resident email.");
    }

    try {
      const { data } = await API.post(`/rooms/${checkInRoom}/check-in`, {
        email: checkInEmail.trim(),
      });

      alert(data?.message || "Resident checked in successfully.");
      setCheckInRoom("");
      setCheckInEmail("");

      await Promise.all([fetchRooms(), fetchProfile(), fetchStudents()]);
    } catch (error) {
      console.error("Check-in error:", error);
      alert(error.response?.data?.message || "Failed to check in resident.");
    }
  };

  const handleCheckOut = async (e) => {
    e.preventDefault();

    if (!canManageRooms) {
      return alert("You do not have permission to check out residents.");
    }

    if (!checkOutEmail) {
      return alert("Please enter resident email.");
    }

    try {
      const { data } = await API.post("/rooms/check-out", {
        email: checkOutEmail.trim(),
      });

      alert(data?.message || "Resident checked out successfully.");
      setCheckOutEmail("");

      await Promise.all([fetchRooms(), fetchProfile(), fetchStudents()]);
    } catch (error) {
      console.error("Check-out error:", error);
      alert(error.response?.data?.message || "Failed to check out resident.");
    }
  };

  const handleAssignStaff = async (complaintId, staffId) => {
    if (!complaintId || !staffId || !isAdmin) {
      if (!isAdmin) alert("Only admin can assign complaints to staff.");
      return;
    }

    try {
      const { data } = await API.put(`/complaints/${complaintId}/assign`, {
        staffId,
      });

      setComplaints((prev) =>
        prev.map((item) => (item._id === complaintId ? data : item)),
      );

      alert("Complaint assigned to staff successfully.");
    } catch (error) {
      console.error("Assign staff error:", error);
      alert(
        error.response?.data?.message || "Failed to assign complaint to staff.",
      );
      await fetchComplaints();
    }
  };

  const handleComplaintStatusChange = async (complaintId, status) => {
    if (!complaintId || !status) return;

    if (!canManageComplaints) {
      return alert("You do not have permission to update complaints.");
    }

    try {
      const { data } = await API.put(`/complaints/${complaintId}/status`, {
        status,
      });

      setComplaints((prev) =>
        prev.map((item) => (item._id === complaintId ? data : item)),
      );

      return data;
    } catch (error) {
      console.error("Complaint status error:", error);
      alert(
        error.response?.data?.message || "Failed to update complaint status.",
      );
      await fetchComplaints();
      throw error;
    }
  };

  const handleComplaintPriorityChange = async (complaintId, priority) => {
    if (!complaintId || !priority) return;

    if (!canManageComplaints) {
      return alert("You do not have permission to update complaints.");
    }

    try {
      const { data } = await API.put(`/complaints/${complaintId}/priority`, {
        priority,
      });

      setComplaints((prev) =>
        prev.map((item) => (item._id === complaintId ? data : item)),
      );

      alert("Complaint priority updated successfully.");
      return data;
    } catch (error) {
      console.error("Complaint priority error:", error);
      alert(
        error.response?.data?.message || "Failed to update complaint priority.",
      );
      await fetchComplaints();
      throw error;
    }
  };

  const handlePayInvoice = async (invoice) => {
    try {
      if (!invoice?._id) {
        alert("Invalid invoice.");
        return;
      }

      if (!window.Razorpay) {
        alert("Razorpay is not loaded. Please refresh the page.");
        return;
      }

      const { data } = await API.post(`/invoices/${invoice._id}/create-order`);

      const razorpay = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "Hostel Management",
        description: `Hostel fee - ${invoice.month}`,
        order_id: data.orderId,

        handler: async (payment) => {
          try {
            const response = await API.post(
              `/invoices/${invoice._id}/verify-payment`,
              {
                razorpay_payment_id: payment.razorpay_payment_id,
                razorpay_order_id: payment.razorpay_order_id,
                razorpay_signature: payment.razorpay_signature,
              },
            );

            alert(
              response?.data?.message || "Payment successful and verified.",
            );

            await fetchInvoices();
          } catch (error) {
            console.error("Payment verification error:", error);
            alert(
              error.response?.data?.message || "Payment verification failed.",
            );
          }
        },

        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },

        theme: {
          color: "#7c3aed",
        },
      });

      razorpay.open();
    } catch (error) {
      console.error("Payment start error:", error);
      alert(error.response?.data?.message || "Failed to start payment.");
    }
  };

  const totalRooms = rooms.length;

  const totalBeds = rooms.reduce(
    (total, room) => total + Number(room?.capacity || 0),
    0,
  );

  const occupiedBeds = rooms.reduce(
    (total, room) => total + Number(room?.occupied || 0),
    0,
  );

  const occupancyRate = totalBeds
    ? Math.round((occupiedBeds / totalBeds) * 100)
    : 0;

  const getAmount = (invoice) =>
    Math.max(
      Number(invoice?.amount ?? invoice?.totalAmount ?? invoice?.total ?? 0),
      0,
    );

  const getPaidAmount = (invoice) =>
    Math.max(Number(invoice?.paidAmount || 0), 0);

  const getInvoiceStatus = (invoice) =>
    invoice?.status?.toString().trim().toLowerCase();

  const paidRevenue = invoices.reduce((total, invoice) => {
    const status = getInvoiceStatus(invoice);
    const amount = getAmount(invoice);
    const paid = getPaidAmount(invoice);

    if (status === "paid") {
      return total + Math.min(paid > 0 ? paid : amount, amount);
    }

    if (status === "partially paid") {
      return total + Math.min(paid, amount);
    }

    return total;
  }, 0);

  const outstandingAmount = invoices.reduce((total, invoice) => {
    const status = getInvoiceStatus(invoice);
    const amount = getAmount(invoice);
    const paid = getPaidAmount(invoice);

    if (status === "unpaid" || status === "overdue") {
      return total + amount;
    }

    if (status === "partially paid") {
      return total + Math.max(amount - paid, 0);
    }

    return total;
  }, 0);

  const activeComplaints = complaints.filter(
    (item) => item?.status?.toString().trim().toLowerCase() !== "resolved",
  ).length;

  const studentRoomNumber = user?.roomNumber?.toString().trim() || "";
  const hasRoom = isStudent && !!studentRoomNumber;

  return {
    user,
    rooms,
    invoices,
    complaints,
    staff,
    students,
    loading,

    checkInRoom,
    setCheckInRoom,
    checkInEmail,
    setCheckInEmail,
    checkOutEmail,
    setCheckOutEmail,

    isComplaintModalOpen,
    setIsComplaintModalOpen,

    isAdmin,
    isStaff,
    isStudent,
    canManageRooms,
    canManageComplaints,

    totalRooms,
    totalBeds,
    occupiedBeds,
    occupancyRate,
    paidRevenue,
    outstandingAmount,
    activeComplaints,

    studentRoomNumber,
    hasRoom,

    fetchProfile,
    updateProfile,
    fetchRooms,
    fetchStudents,
    fetchInvoices,
    fetchComplaints,
    fetchStaff,
    fetchMessageContacts,

    handleLogout,
    handleDeleteRoom,
    handleCheckIn,
    handleCheckOut,
    handlePayInvoice,
    handleAssignStaff,
    handleComplaintStatusChange,
    handleComplaintPriorityChange,

    messageContacts,
    contactLoading,
    selectedContact,
    setSelectedContact,
    newMessage,
    setNewMessage,
    newMessageSending,
    handleSendNewMessage,
  };
};

export default useDashboard;
