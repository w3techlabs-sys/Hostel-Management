import { useEffect, useState } from "react";
import { UserCheck } from "lucide-react";
import API from "../api/axios";

const CheckInForm = ({
  rooms,
  checkInRoom,
  setCheckInRoom,
  checkInEmail,
  setCheckInEmail,
  onSubmit,
}) => {
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoadingStudents(true);

      const response = await API.get("/users");

      const users = Array.isArray(response.data)
        ? response.data
        : response.data.users || [];

      const studentUsers = users.filter(
        (user) => user.role === "student"
      );

      setStudents(studentUsers);
    } catch (error) {
      console.error("Failed to load residents:", error);
      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleResidentChange = (e) => {
    const selectedId = e.target.value;

    const selectedStudent = students.find(
      (student) => (student._id || student.id) === selectedId
    );

    setCheckInEmail(selectedStudent?.email || "");
  };

  return (
    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-white">
        <UserCheck size={20} className="text-emerald-400" />
        Resident Check-In
      </h2>

      <form onSubmit={onSubmit} className="space-y-4">
        {/* Room */}
        <select
          required
          value={checkInRoom}
          onChange={(e) => setCheckInRoom(e.target.value)}
          className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white"
        >
          <option value="">Choose a room</option>

          {rooms.map((room) => (
            <option
              key={room._id}
              value={room._id}
              disabled={
                Number(room.occupied || 0) >=
                Number(room.capacity || 0)
              }
            >
              {room.roomNumber} - {room.type || "Standard"} (
              {room.occupied}/{room.capacity})
            </option>
          ))}
        </select>

        {/* Resident */}
        <select
          required
          value={
            students.find(
              (student) => student.email === checkInEmail
            )?._id || ""
          }
          onChange={handleResidentChange}
          disabled={loadingStudents}
          className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white disabled:opacity-60"
        >
          <option value="">
            {loadingStudents
              ? "Loading residents..."
              : "Choose a resident"}
          </option>

          {students.map((student) => (
            <option
              key={student._id || student.id}
              value={student._id || student.id}
            >
              {student.name} - {student.email}
              {student.roomNumber
                ? ` - Room ${student.roomNumber}`
                : ""}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={loadingStudents || !checkInEmail}
          className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white py-2.5 rounded-lg font-medium transition"
        >
          Check In Resident
        </button>
      </form>
    </div>
  );
};

export default CheckInForm;