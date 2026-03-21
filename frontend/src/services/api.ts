import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8080/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

export interface DashboardMetrics {
    totalRevenueLastMonth: number;
    totalRevenueThisMonth: number;
    occupancyRate: number;
    activeBookingsCount: number;
    projectedRevenueNext30Days: number;
    projectedRevenueEndOfQuarter?: number;
    projectedRevenueHighSeason?: number;
    revenueVsProjectionChartData: any[];
    weeklyPerformance: { date: string; revenue: number; occupancy: number }[];
    
    // ADICIONE ESTE CAMPO ABAIXO:
    weeklyComparativePerformance?: Array<{
        label: string | number;
        values: Array<{
            date: string | number;
            revenue: number;
            occupancy: number;
        }>;
    }>;

    yearOverYearRevenue: Record<number, number>;
    revenueByChannel: Record<string, number>;
    alerts: string[];

    // Financial Intelligence Fields
    yearlyRevenueCurrent: number;
    yearlyRevenueTarget: number;
    monthlyRevenueTarget: number;
    topChannels: Array<{
        name: string;
        count: number;
        revenue: number;
        percentage: number;
    }>;
    seasonalityInsights: Array<{
        name: string;
        dateRange: string;
        expectationOccupancy: number; // 0-100
    }>;
}
export interface Room {
    id: number;
    number: string;
    type: string;
    status: string;
    lastCleaned?: string;
    currentGuest?: string;
    nextBooking?: string;
}

export interface Booking {
    id?: number;
    guestName: string;
    roomNumber: string; // Backend might need room ID, but let's stick to number for now or update backend
    // Actually backend Booking entity doesn't have roomNumber, it has guestName, checkIn, checkOut, roomType, totalPrice, status.
    // Wait, backend Booking entity is missing room relation?
    // Let's check Booking.java again.
    // Booking.java has: guestName, checkIn, checkOut, roomType, totalPrice, status. NO ROOM NUMBER.
    // This is a discrepancy. Frontend 'BookingManagement' uses 'roomNumber'.
    // I should probably add roomNumber to Booking entity or map it.
    // For now, I'll assume 'roomType' is what we have, or I should add 'roomNumber' to backend Booking.
    // Given 'Pousada' usually assigns specific rooms, 'roomNumber' is critical.
    // I will add 'roomNumber' to Booking.java in backend first!
    checkIn: string;
    checkOut: string;
    roomType: string;
    totalPrice: number;
    status: 'CONFIRMED' | 'PENDING' | 'CANCELLED';
}

export const getDashboardMetrics = async (month?: number, year?: number) => {
    const params = { month, year };
    const response = await api.get<DashboardMetrics>('/dashboard/metrics', { params });
    return response.data;
};

export const getRooms = async (date?: string) => {
    const params = date ? { date } : {};
    const response = await api.get<Room[]>('/rooms', { params });
    return response.data;
};

export const updateRoomStatus = async (id: number, status: string) => {
    const response = await api.put<Room>(`/rooms/${id}/status`, { status });
    return response.data;
};

export const getBookings = async () => {
    const response = await api.get<Booking[]>('/bookings');
    return response.data;
};

export const createBooking = async (booking: Booking) => {
    const response = await api.post<Booking>('/bookings', booking);
    return response.data;
};

export const updateBooking = async (id: number, booking: Booking) => {
    const response = await api.put<Booking>(`/bookings/${id}`, booking);
    return response.data;
};

export const deleteBooking = async (id: number) => {
    await api.delete(`/bookings/${id}`);
};

export default api;
