import React from "react";

interface HeatmapData {
  day: string;
  revenue: number;
  occupancy: number;
}

interface Props {
  data: HeatmapData[];
  year: number;
}

const getColor = (value: number) => {
  if (value >= 600) return "bg-indigo-500 text-white";
  if (value >= 530) return "bg-indigo-400 text-white";
  if (value >= 500) return "bg-indigo-300";
  if (value >= 450) return "bg-indigo-200";
  return "bg-slate-100";
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
};

const WeeklyHeatmap: React.FC<Props> = ({ data, year }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      
      <div className="p-6 border-b border-slate-50">
        <h3 className="text-lg font-bold text-slate-800">
          Performance Semanal
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">

          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-slate-500">Sem</th>

              {data.map((d, i) => (
                <th key={i} className="px-4 py-3 text-center text-slate-500">
                  {d.day}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            <tr>
              <td className="px-4 py-4 font-semibold text-slate-600">
                {year}
              </td>

              {data.map((d, i) => (
                <td key={i} className="p-2 text-center">
                  
                  <div
                    className={`rounded-lg px-3 py-2 text-xs font-semibold ${getColor(
                      d.revenue
                    )}`}
                  >
                    {formatCurrency(d.revenue)}
                    <div className="text-[10px] opacity-80">
                      {d.occupancy.toFixed(0)}%
                    </div>
                  </div>

                </td>
              ))}
            </tr>
          </tbody>

        </table>
      </div>
    </div>
  );
};

export default WeeklyHeatmap;