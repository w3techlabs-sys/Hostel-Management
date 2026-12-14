import React, { useState } from "react";
import API from "../api/axios";
import { BedDouble } from "lucide-react";

const AddRoomModal = ({ onRoomAdded }) => {
  const [newRoom, setNewRoom] = useState({
    roomNumber: "",
    capacity: 2,
    type: "Non-AC",
    rentPerMonth: "",
  });

  const handleRoomSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("/rooms", {
        roomNumber: newRoom.roomNumber,
        capacity: Number(newRoom.capacity),
        type: newRoom.type,
        rentPerMonth: Number(newRoom.rentPerMonth),
      });

      setNewRoom({
        roomNumber: "",
        capacity: 2,
        type: "Non-AC",
        rentPerMonth: "",
      });

      if (onRoomAdded) {
        onRoomAdded();
      }
    } catch (err) {
      console.error(err);

      alert(
        "Failed to add room: " +
          (err.response?.data?.message || err.message)
      );
    }
  };

  return (
    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <BedDouble size={20} className="text-emerald-400" />
        Add New Room
      </h2>

      <form onSubmit={handleRoomSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-slate-300 mb-1">
            Room Number
          </label>

          <input
            type="text"
            required
            placeholder="e.g. B-204"
            value={newRoom.roomNumber}
            onChange={(e) =>
              setNewRoom({
                ...newRoom,
                roomNumber: e.target.value,
              })
            }
            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Capacity
            </label>

            <input
              type="number"
              required
              min="1"
              value={newRoom.capacity}
              onChange={(e) =>
                setNewRoom({
                  ...newRoom,
                  capacity: e.target.value,
                })
              }
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Type
            </label>

            <select
              value={newRoom.type}
              onChange={(e) =>
                setNewRoom({
                  ...newRoom,
                  type: e.target.value,
                })
              }
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="Non-AC">Non-AC</option>
              <option value="AC">AC</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Rent / Month (₹)
            </label>

            <input
              type="number"
              required
              min="0"
              placeholder="5000"
              value={newRoom.rentPerMonth}
              onChange={(e) =>
                setNewRoom({
                  ...newRoom,
                  rentPerMonth: e.target.value,
                })
              }
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-lg font-medium transition duration-200"
        >
          Add Room
        </button>
      </form>
    </div>
  );
};

export default AddRoomModal;