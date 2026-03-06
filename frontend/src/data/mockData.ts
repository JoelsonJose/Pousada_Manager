export const mockDashboardData = {
  totalRevenueLastMonth: 24500.00,
  totalRevenueThisMonth: 32450.00,
  occupancyRate: 0.78,
  activeBookingsCount: 12,
  projectedRevenueNext30Days: 45000.00,
  projectedRevenueEndOfQuarter: 125000.00,
  projectedRevenueHighSeason: 180000.00,
  monthlyGrowth: 0.12, // 12%
  revenueVsProjectionChartData: [
    { name: '01/02', value: 1200 },
    { name: '02/02', value: 1500 },
    { name: '03/02', value: 1100 },
    { name: '04/02', value: 2300 },
    { name: '05/02', value: 1800 },
    { name: '06/02', value: 2900 },
    { name: '07/02', value: 3200 },
  ],
  roomStatusData: [
    { name: 'Disponível', value: 12, color: '#10b981' }, // emerald-500
    { name: 'Ocupado', value: 8, color: '#ef4444' }, // red-500
    { name: 'Limpeza', value: 3, color: '#f59e0b' }, // amber-500
    { name: 'Manutenção', value: 2, color: '#6366f1' }, // indigo-500
  ]
};
