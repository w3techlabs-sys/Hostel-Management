const FinancialOverview = ({
  paidRevenue,
  outstandingAmount,
  occupancyRate,
}) => {
  const cards = [
    {
      title: "Paid Revenue",
      value: `₹${paidRevenue.toLocaleString("en-IN")}`,
      style: "text-emerald-400",
    },
    {
      title: "Outstanding",
      value: `₹${outstandingAmount.toLocaleString("en-IN")}`,
      style: "text-red-400",
    },
    {
      title: "Occupancy Rate",
      value: `${occupancyRate}%`,
      style: "text-indigo-400",
    },
  ];

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className="bg-slate-800 p-5 rounded-2xl border border-slate-700
                     hover:border-slate-600 hover:shadow-lg transition duration-200"
        >
          <p className="text-sm text-slate-400">
            {card.title}
          </p>

          <p className={`text-2xl font-bold mt-2 ${card.style}`}>
            {card.value}
          </p>
        </div>
      ))}
    </section>
  );
};

export default FinancialOverview;