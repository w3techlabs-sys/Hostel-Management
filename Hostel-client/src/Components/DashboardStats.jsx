import {
  Home,
  AlertCircle,
  CheckCircle2,
  CreditCard,
  BedDouble,
} from "lucide-react";

const DashboardStats = ({
  totalRooms,
  activeComplaints,
  occupiedBeds,
  totalBeds,
  invoiceCount,
  isStaff = false,
}) => {
  const availableBeds = Math.max(totalBeds - occupiedBeds, 0);

  const stats = [
    {
      label: "Total Rooms",
      value: totalRooms,
      icon: Home,
      iconStyle: "bg-indigo-500/10 text-indigo-400",
    },
    {
      label: isStaff ? "Assigned Complaints" : "Active Complaints",
      value: activeComplaints,
      icon: AlertCircle,
      iconStyle: "bg-amber-500/10 text-amber-400",
    },
    {
      label: "Occupied Beds",
      value: `${occupiedBeds} / ${totalBeds}`,
      icon: CheckCircle2,
      iconStyle: "bg-emerald-500/10 text-emerald-400",
    },
    isStaff
      ? {
          label: "Available Beds",
          value: availableBeds,
          icon: BedDouble,
          iconStyle: "bg-purple-500/10 text-purple-400",
        }
      : {
          label: "Invoices Issued",
          value: invoiceCount,
          icon: CreditCard,
          iconStyle: "bg-purple-500/10 text-purple-400",
        },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="bg-slate-800 p-5 rounded-2xl border border-slate-700 hover:border-slate-600 hover:shadow-lg transition duration-200"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.iconStyle}`}>
                <Icon size={28} />
              </div>

              <div>
                <p className="text-sm text-slate-400">{stat.label}</p>

                <p className="text-2xl font-bold text-white mt-1">
                  {stat.value}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default DashboardStats;
