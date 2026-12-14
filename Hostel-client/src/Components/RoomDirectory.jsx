import { BedDouble, Trash2 } from "lucide-react";

const RoomDirectory = ({ rooms, canManageRooms, onDeleteRoom }) => {
  return (
    <div
      id="room-directory"
      className="bg-slate-800 p-6 rounded-2xl border border-slate-700"
    >
      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2 text-white">
            <BedDouble size={20} className="text-emerald-400" />
            Room Directory
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            View room availability, occupancy and rental details.
          </p>
        </div>

        <span className="text-xs bg-slate-700 text-slate-300 px-3 py-1.5 rounded-full">
          {rooms.length} {rooms.length === 1 ? "Room" : "Rooms"}
        </span>
      </div>

      {/* =====================================================
          ROOM TABLE
      ====================================================== */}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-700/60 text-slate-300 uppercase text-xs">
            <tr>
              <th className="p-3">Room No.</th>

              <th className="p-3">Occupancy</th>

              <th className="p-3">Type</th>

              <th className="p-3">Rent / Month</th>

              <th className="p-3">Status</th>

              {/* DELETE IS ADMIN ONLY */}

              {canManageRooms && <th className="p-3 text-center">Action</th>}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-700">
            {rooms.length > 0 ? (
              rooms.map((room) => {
                const occupied = Number(room?.occupied || 0);

                const capacity = Number(room?.capacity || 0);

                const occupancyPercentage =
                  capacity > 0 ? Math.round((occupied / capacity) * 100) : 0;

                const safePercentage = Math.min(
                  Math.max(occupancyPercentage, 0),
                  100,
                );

                return (
                  <tr
                    key={room._id}
                    className="hover:bg-slate-700/30 transition"
                  >
                    {/* ROOM NUMBER */}

                    <td className="p-3">
                      <span className="font-semibold text-white">
                        {room.roomNumber}
                      </span>
                    </td>

                    {/* OCCUPANCY */}

                    <td className="p-3">
                      <div className="min-w-[140px]">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-slate-300">
                            {occupied} / {capacity} Beds
                          </span>

                          <span className="text-xs text-slate-500">
                            {safePercentage}%
                          </span>
                        </div>

                        <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-500 rounded-full transition-all"
                            style={{
                              width: `${safePercentage}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* TYPE */}

                    <td className="p-3 text-slate-300">
                      {room.type || "Standard"}
                    </td>

                    {/* RENT */}

                    <td className="p-3 font-medium text-slate-200">
                      ₹{Number(room.rentPerMonth || 0).toLocaleString("en-IN")}
                    </td>

                    {/* STATUS */}

                    <td className="p-3">
                      <span
                        className={`inline-flex px-2.5 py-1 text-xs rounded-full border ${
                          room.status === "Available"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                            : room.status === "Full"
                              ? "bg-red-500/10 text-red-400 border-red-500/30"
                              : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                        }`}
                      >
                        {room.status || "Available"}
                      </span>
                    </td>

                    {/* =================================================
                        ADMIN ONLY DELETE ACTION
                    ================================================== */}

                    {canManageRooms && (
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => onDeleteRoom(room._id)}
                          disabled={occupied > 0}
                          title={
                            occupied > 0
                              ? "Cannot delete a room with residents"
                              : "Delete room"
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                            occupied > 0
                              ? "bg-slate-700 text-slate-500 cursor-not-allowed"
                              : "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-600 hover:text-white"
                          }`}
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={canManageRooms ? 6 : 5}
                  className="p-10 text-center"
                >
                  <BedDouble
                    size={36}
                    className="mx-auto text-slate-600 mb-3"
                  />

                  <p className="text-slate-300 font-medium">
                    No rooms added yet
                  </p>

                  <p className="text-sm text-slate-500 mt-1">
                    Add your first room to see it here.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RoomDirectory;
