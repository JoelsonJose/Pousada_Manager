import React from "react";

interface DayData {
  day: string;
  revenue: number;
  occupancy: number;
}

interface RowData {
  label: string;
  values: DayData[];
}

interface Props {
  rows?: RowData[];
}

const getColor = (value: number) => {
  if (value >= 600) return "bg-indigo-500 text-white";
  if (value >= 530) return "bg-indigo-400 text-white";
  if (value >= 500) return "bg-indigo-300";
  if (value >= 450) return "bg-indigo-200";
  return "bg-slate-100";
};

const getRowLabelClass = (label: string) => {
  if (label.toLowerCase().includes("projeção")) return "text-purple-600 font-bold";
  if (label.toLowerCase().includes("semana")) return "text-slate-700 font-bold";
  return "text-slate-600 font-semibold";
};

const getCellClass = (label: string, value: number, colIndex: number) => {
  if (label.toLowerCase().includes("projeção") && (colIndex === 3 || colIndex === 4)) {
    return "bg-purple-600 text-white";
  }

  return getColor(value);
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);

const WeeklyHeatmap: React.FC<Props> = ({ rows = [] }) => {

  // se não houver dados ainda
  if (!rows.length) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-slate-400">
        Nenhum dado disponível
      </div>
    );
  }

  const days = rows[0]?.values ?? [];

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

              {days.map((d, i) => (
                <th key={i} className="px-4 py-3 text-center text-slate-500">
                  {d.day}
                </th>
              ))}

            </tr>
          </thead>

          <tbody>

            {rows.map((row, i) => (
              <tr key={i} className="border-t border-slate-100">

                <td className={`px-4 py-4 ${getRowLabelClass(row.label)}`}>
                  {row.label}
                </td>

                {row.values.map((d, j) => (
                  <td key={j} className="p-2 text-center">

                    <div
                      className={`rounded-lg px-3 py-2 text-xs font-semibold flex justify-center gap-1 ${getCellClass(
                        row.label,
                        d.revenue,
                        j
                      )}`}
                    >
                      <span className="whitespace-nowrap">
                        {j === 0 && i === 0 ? (
                          <span className="inline-flex items-center gap-1 text-emerald-500 font-bold">
                            <span className="text-[0.65rem]">▲</span>
                            {formatCurrency(d.revenue)}
                          </span>
                        ) : (
                          <span className="font-bold">{formatCurrency(d.revenue)}</span>
                        )}
                      </span>

                      <span className="opacity-80">
                        | {d.occupancy.toFixed(0)}%
                      </span>

                    </div>

                  </td>
                ))}

              </tr>
            ))}

          </tbody>

        </table>
      </div>
    </div>
  );
};

export default WeeklyHeatmap;