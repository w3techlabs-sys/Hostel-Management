import { useEffect, useState } from "react";
import { UserMinus } from "lucide-react";
import API from "../api/axios";

const CheckOutForm = ({ checkOutEmail, setCheckOutEmail, onSubmit }) => {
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

      const studentUsers = users.filter((user) => user.role === "student");

      setStudents(studentUsers);
    } catch (error) {
      console.error("Failed to load residents:", error);
      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  };

  return (
    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <UserMinus size={20} className="text-orange-400" />
        Resident Check-Out
      </h2>

      <form onSubmit={onSubmit} className="space-y-4">
        <select
          required
          value={
            students.find((student) => student.email === checkOutEmail)?._id ||
            ""
          }
          onChange={(e) => {
            const selectedStudent = students.find(
              (student) => (student._id || student.id) === e.target.value,
            );

            setCheckOutEmail(selectedStudent?.email || "");
          }}
          disabled={loadingStudents}
          className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white disabled:opacity-60"
        >
          <option value="">
            {loadingStudents ? "Loading residents..." : "Choose resident"}
          </option>

          {students.map((student) => (
            <option
              key={student._id || student.id}
              value={student._id || student.id}
            >
              {student.name} - {student.email}
              {student.roomNumber ? ` - Room ${student.roomNumber}` : ""}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={loadingStudents || !checkOutEmail}
          className="w-full bg-orange-600 hover:bg-orange-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white py-2.5 rounded-lg font-medium transition"
        >
          Check Out Resident
        </button>
      </form>
    </div>
  );
};

export default CheckOutForm;
