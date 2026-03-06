package com.pousadamanager.service;

import com.pousadamanager.dto.DashboardMetricsDto;
import com.pousadamanager.model.Booking;
import com.pousadamanager.model.BookingStatus;
import com.pousadamanager.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final BookingRepository bookingRepository;
    private static final Logger logger = LoggerFactory.getLogger(DashboardService.class);

    public DashboardMetricsDto getDashboardMetrics(Integer month, Integer year) {
        try {
            LocalDate today = LocalDate.now();
            int targetMonth = (month != null) ? month : today.getMonthValue();
            int targetYear = (year != null) ? year : today.getYear();
            
            logger.info("Fetching dashboard metrics for Month: {}, Year: {}", targetMonth, targetYear);

            LocalDate firstDayThisMonth = LocalDate.of(targetYear, targetMonth, 1);
            LocalDate lastDayThisMonth = firstDayThisMonth.withDayOfMonth(firstDayThisMonth.lengthOfMonth());
            
            LocalDate firstDayLastMonth = firstDayThisMonth.minusMonths(1);
            LocalDate lastDayLastMonth = firstDayLastMonth.withDayOfMonth(firstDayLastMonth.lengthOfMonth());
            
            LocalDate firstDaySameMonthLastYear = firstDayThisMonth.minusYears(1);
            LocalDate lastDaySameMonthLastYear = lastDayThisMonth.minusYears(1);

            // Fetch ALL bookings and filter in memory to diagnose status issues
            List<Booking> allBookings = bookingRepository.findAll();
            logger.info("Found a total of {} bookings in the database (before filtering).", allBookings.size());

            List<Booking> allConfirmed = allBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.CONFIRMED)
                .collect(Collectors.toList());
            logger.info("Found {} confirmed bookings after filtering in memory.", allConfirmed.size());


            if (!allConfirmed.isEmpty()) {
                logger.info("Sample of CONFIRMED bookings found:");
                allConfirmed.stream().limit(5).forEach(b -> logger.info("Booking ID: {}, CheckIn: {}, CheckOut: {}, Price: {}, Status: {}, Source: {}", b.getId(), b.getCheckIn(), b.getCheckOut(), b.getTotalPrice(), b.getStatus(), b.getSource()));
            }

            // 1. Revenue Calculations
            BigDecimal revenueThisMonth = calculateRevenueInMemory(allConfirmed, firstDayThisMonth, lastDayThisMonth);
            BigDecimal revenueLastMonth = calculateRevenueInMemory(allConfirmed, firstDayLastMonth, lastDayLastMonth);

            // 2. Financial Intelligence - Annual Goals & Projections
            BigDecimal yearlyRevenueCurrent = calculateRevenueInMemory(allConfirmed, LocalDate.of(targetYear, 1, 1), LocalDate.of(targetYear, 12, 31));
            BigDecimal yearlyRevenueLastYear = calculateRevenueInMemory(allConfirmed, LocalDate.of(targetYear - 1, 1, 1), LocalDate.of(targetYear - 1, 12, 31));
            BigDecimal yearlyRevenueTarget = yearlyRevenueLastYear.multiply(BigDecimal.valueOf(1.15)); // +15%

            // 3. Monthly Target
            BigDecimal revenueSameMonthLastYear = calculateRevenueInMemory(allConfirmed, firstDaySameMonthLastYear, lastDaySameMonthLastYear);
            BigDecimal monthlyRevenueTarget = revenueSameMonthLastYear.multiply(BigDecimal.valueOf(1.15));

            // 4. Occupancy Rate
            long activeBookings = filterOverlappingBookings(allConfirmed, firstDayThisMonth, lastDayThisMonth).size();
            double occupancyRate = calculateOccupancyRate(allConfirmed, firstDayThisMonth, lastDayThisMonth, 10);

            // 5. Projections (Next 30 Days based on Avg)
            BigDecimal avgDailyRevenueLastMonth = BigDecimal.ZERO;
            if (revenueLastMonth.compareTo(BigDecimal.ZERO) > 0) {
                 avgDailyRevenueLastMonth = revenueLastMonth.divide(BigDecimal.valueOf(firstDayLastMonth.lengthOfMonth()), 2, RoundingMode.HALF_UP);
            }
            BigDecimal projectedRevenueNext30Days = avgDailyRevenueLastMonth.multiply(BigDecimal.valueOf(30));
            
            // Additional Projections
            int currentQuarter = (today.getMonthValue() - 1) / 3 + 1;
            LocalDate lastDateOfQuarter = LocalDate.of(today.getYear(), currentQuarter * 3, 1);
            lastDateOfQuarter = lastDateOfQuarter.withDayOfMonth(lastDateOfQuarter.lengthOfMonth());
            BigDecimal projectedRevenueEndOfQuarter = calculateRevenueInMemory(allConfirmed, today, lastDateOfQuarter);
            BigDecimal projectedRevenueHighSeason = BigDecimal.ZERO; // Placeholder

            // 6. Top Channels (Ranking)
            List<Booking> thisMonthCheckIns = filterByCheckIn(allConfirmed, firstDayThisMonth, lastDayThisMonth);
            List<Map<String, Object>> topChannels = calculateTopChannels(thisMonthCheckIns);

            // 7. Seasonality Insights
            List<Map<String, Object>> seasonalityInsights = calculateSeasonalityInsights(allConfirmed, targetYear - 1);

            // 8. Chart Data (Revenue vs Target)
            List<DashboardMetricsDto.ChartDataPoint> chartData = generateChartDataForMonth(thisMonthCheckIns, allConfirmed, firstDayThisMonth, firstDaySameMonthLastYear);

            Map<Integer, BigDecimal> yearOverYear = new HashMap<>();
            yearOverYear.put(targetYear, yearlyRevenueCurrent);
            yearOverYear.put(targetYear - 1, yearlyRevenueLastYear);
            yearOverYear.put(targetYear + 1, yearlyRevenueTarget);

            Map<String, Double> channelDist = new HashMap<>();
            for (Map<String, Object> channel : topChannels) {
                channelDist.put((String) channel.get("name"), (Double) channel.get("percentage"));
            }

            List<Map<String, Object>> dailyPerf = generateDailyPerformance(allConfirmed, thisMonthCheckIns, firstDayThisMonth);
            List<String> alerts = generateAlerts(occupancyRate, revenueThisMonth, revenueLastMonth, monthlyRevenueTarget);

            logger.info("Successfully calculated all dashboard metrics.");

            return DashboardMetricsDto.builder()
                    .totalRevenueLastMonth(revenueLastMonth)
                    .totalRevenueThisMonth(revenueThisMonth)
                    .activeBookingsCount((int) activeBookings)
                    .occupancyRate((int) Math.round(occupancyRate))
                    .projectedRevenueNext30Days(projectedRevenueNext30Days)
                    .projectedRevenueEndOfQuarter(projectedRevenueEndOfQuarter)
                    .projectedRevenueHighSeason(projectedRevenueHighSeason)
                    .revenueVsProjectionChartData(chartData)
                    .weeklyPerformance(dailyPerf)
                    .yearOverYearRevenue(yearOverYear)
                    .revenueByChannel(channelDist)
                    .alerts(alerts)
                    .yearlyRevenueCurrent(yearlyRevenueCurrent)
                    .yearlyRevenueTarget(yearlyRevenueTarget)
                    .monthlyRevenueTarget(monthlyRevenueTarget)
                    .topChannels(topChannels)
                    .seasonalityInsights(seasonalityInsights)
                    .build();
        } catch (Exception e) {
            logger.error("An unexpected error occurred in getDashboardMetrics", e);
            // Return an empty or default DTO to avoid breaking the frontend
            return DashboardMetricsDto.builder()
                .totalRevenueLastMonth(BigDecimal.ZERO)
                .totalRevenueThisMonth(BigDecimal.ZERO)
                .activeBookingsCount(0)
                .occupancyRate(0)
                .projectedRevenueNext30Days(BigDecimal.ZERO)
                .projectedRevenueEndOfQuarter(BigDecimal.ZERO)
                .projectedRevenueHighSeason(BigDecimal.ZERO)
                .revenueVsProjectionChartData(new ArrayList<>())
                .weeklyPerformance(new ArrayList<>())
                .yearOverYearRevenue(new HashMap<>())
                .revenueByChannel(new HashMap<>())
                .alerts(Collections.singletonList("Error calculating metrics: " + e.getMessage()))
                .yearlyRevenueCurrent(BigDecimal.ZERO)
                .yearlyRevenueTarget(BigDecimal.ZERO)
                .monthlyRevenueTarget(BigDecimal.ZERO)
                .topChannels(new ArrayList<>())
                .seasonalityInsights(new ArrayList<>())
                .build();
        }
    }

    // --- Helper Methods ---
    
    private List<Booking> filterByCheckIn(List<Booking> all, LocalDate start, LocalDate end) {
        return all.stream()
            .filter(b -> b.getCheckIn() != null && !b.getCheckIn().isBefore(start) && !b.getCheckIn().isAfter(end))
            .collect(Collectors.toList());
    }

    private BigDecimal calculateRevenueInMemory(List<Booking> all, LocalDate start, LocalDate end) {
        return all.stream()
                .filter(b -> {
                    LocalDate bStart = b.getCheckIn();
                    LocalDate bEnd = b.getCheckOut();
                    if (bStart == null || bEnd == null) return false;
                    return !bStart.isAfter(end) && !bEnd.isBefore(start);
                })
                .map(b -> {
                    LocalDate bStart = b.getCheckIn();
                    LocalDate bEnd = b.getCheckOut();
                    
                    BigDecimal total = b.getTotalPrice();
                    if (total == null) return BigDecimal.ZERO;
                    
                    long nights = ChronoUnit.DAYS.between(bStart, bEnd);
                    if (nights <= 0) nights = 1; // Avoid division by zero, treat as 1 night
                    
                    BigDecimal dailyRate = total.divide(BigDecimal.valueOf(nights), 2, RoundingMode.HALF_UP);
                    
                    LocalDate effectiveStart = bStart.isBefore(start) ? start : bStart;
                    LocalDate effectiveEnd = bEnd.isAfter(end) ? end : bEnd;
                    
                    long overlap = ChronoUnit.DAYS.between(effectiveStart, effectiveEnd);
                    if (overlap <= 0) return BigDecimal.ZERO;
                    
                    return dailyRate.multiply(BigDecimal.valueOf(overlap));
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private List<Booking> filterOverlappingBookings(List<Booking> all, LocalDate start, LocalDate end) {
        return all.stream()
            .filter(b -> b.getCheckIn() != null && b.getCheckOut() != null &&
                        !b.getCheckIn().isAfter(end) && 
                        !b.getCheckOut().isBefore(start))
            .collect(Collectors.toList());
    }

    private double calculateOccupancyRate(List<Booking> allBookings, LocalDate startOfMonth, LocalDate endOfMonth, int totalRooms) {
        if (allBookings.isEmpty()) return 0.0;
        
        long totalOccupiedNights = 0;
        List<Booking> relevant = filterOverlappingBookings(allBookings, startOfMonth, endOfMonth);
        
        for (Booking b : relevant) {
            LocalDate effectiveCheckIn = b.getCheckIn().isBefore(startOfMonth) ? startOfMonth : b.getCheckIn();
            LocalDate effectiveCheckOut = b.getCheckOut().isAfter(endOfMonth) ? endOfMonth.plusDays(1) : b.getCheckOut();
            
            if (!effectiveCheckIn.isBefore(effectiveCheckOut)) continue;
            totalOccupiedNights += ChronoUnit.DAYS.between(effectiveCheckIn, effectiveCheckOut);
        }

        long daysInMonth = ChronoUnit.DAYS.between(startOfMonth, endOfMonth.plusDays(1));
        long totalAvailableNights = daysInMonth * totalRooms;
        if (totalAvailableNights == 0) return 0;
        
        return ((double) totalOccupiedNights / totalAvailableNights) * 100;
    }

    private List<Map<String, Object>> calculateTopChannels(List<Booking> bookings) {
        if (bookings == null) return new ArrayList<>();
        Map<String, Long> counts = new HashMap<>();
        Map<String, BigDecimal> revenues = new HashMap<>();
        long totalCount = bookings.size();

        for (Booking b : bookings) {
            String source = (b.getSource() != null && !b.getSource().trim().isEmpty()) ? b.getSource() : "Direto";
            counts.put(source, counts.getOrDefault(source, 0L) + 1);
            revenues.put(source, revenues.getOrDefault(source, BigDecimal.ZERO).add(b.getTotalPrice() != null ? b.getTotalPrice() : BigDecimal.ZERO));
        }

        return counts.entrySet().stream()
                .map(entry -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("name", entry.getKey());
                    map.put("count", entry.getValue());
                    map.put("revenue", revenues.get(entry.getKey()));
                    map.put("percentage", (totalCount > 0) ? (entry.getValue().doubleValue() / totalCount) * 100 : 0.0);
                    return map;
                })
                .sorted((a, b) -> Long.compare((Long) b.get("count"), (Long) a.get("count")))
                .collect(Collectors.toList());
    }

    private List<Map<String, Object>> calculateSeasonalityInsights(List<Booking> allConfirmed, int referenceYear) {
        List<Map<String, Object>> insights = new ArrayList<>();
        addSeasonalityEvent(insights, "Carnaval", LocalDate.of(referenceYear, 2, 10), LocalDate.of(referenceYear, 2, 17), allConfirmed);
        addSeasonalityEvent(insights, "São João", LocalDate.of(referenceYear, 6, 20), LocalDate.of(referenceYear, 6, 30), allConfirmed);
        addSeasonalityEvent(insights, "Férias de Julho", LocalDate.of(referenceYear, 7, 1), LocalDate.of(referenceYear, 7, 31), allConfirmed);
        addSeasonalityEvent(insights, "Réveillon", LocalDate.of(referenceYear, 12, 26), LocalDate.of(referenceYear + 1, 1, 2), allConfirmed);
        return insights;
    }

    private void addSeasonalityEvent(List<Map<String, Object>> list, String name, LocalDate start, LocalDate end, List<Booking> allBookings) {
        double occupancy = calculateOccupancyRate(allBookings, start, end, 10);
        
        Map<String, Object> event = new HashMap<>();
        event.put("name", name);
        event.put("dateRange", String.format("%02d/%02d a %02d/%02d", start.getDayOfMonth(), start.getMonthValue(), end.getDayOfMonth(), end.getMonthValue()));
        event.put("expectationOccupancy", occupancy);
        list.add(event);
    }
    
    private List<DashboardMetricsDto.ChartDataPoint> generateChartDataForMonth(List<Booking> thisMonthBookings, List<Booking> allConfirmed, LocalDate firstDayThisMonth, LocalDate firstDayLastYear) {
        List<DashboardMetricsDto.ChartDataPoint> data = new ArrayList<>();
        int daysInMonth = firstDayThisMonth.lengthOfMonth();
        
        Map<Integer, BigDecimal> realRevenueMap = new HashMap<>();
        if (thisMonthBookings != null) {
            for (Booking b : thisMonthBookings) {
                 if (b.getCheckIn() != null && b.getCheckIn().getMonth() == firstDayThisMonth.getMonth()) {
                     realRevenueMap.merge(b.getCheckIn().getDayOfMonth(), 
                                          b.getTotalPrice() != null ? b.getTotalPrice() : BigDecimal.ZERO, 
                                          BigDecimal::add);
                 }
            }
        }
        
        LocalDate endLastYear = firstDayLastYear.withDayOfMonth(firstDayLastYear.lengthOfMonth());
        List<Booking> lastYearBookings = filterByCheckIn(allConfirmed, firstDayLastYear, endLastYear);
        
        Map<Integer, BigDecimal> targetRevenueMap = new HashMap<>();
        for (Booking b : lastYearBookings) {
             if (b.getCheckIn() != null) {
                 targetRevenueMap.merge(b.getCheckIn().getDayOfMonth(), 
                                      b.getTotalPrice() != null ? b.getTotalPrice() : BigDecimal.ZERO, 
                                      BigDecimal::add);
             }
        }

        for (int i = 1; i <= daysInMonth; i++) {
            BigDecimal actual = realRevenueMap.getOrDefault(i, BigDecimal.ZERO);
            BigDecimal lastYear = targetRevenueMap.getOrDefault(i, BigDecimal.ZERO);
            BigDecimal target = lastYear.multiply(BigDecimal.valueOf(1.15));
            
            data.add(new DashboardMetricsDto.ChartDataPoint(
                String.format("%02d/%02d", i, firstDayThisMonth.getMonthValue()),
                actual,
                target
            ));
        }
        return data;
    }
    
    private List<Map<String, Object>> generateDailyPerformance(List<Booking> allActive, List<Booking> checkInBookings, LocalDate firstDayOfMonth) {
        List<Map<String, Object>> dailyPerf = new ArrayList<>();
        int daysInMonth = firstDayOfMonth.lengthOfMonth();
        
        if (checkInBookings != null) {
            for (int i = 1; i <= daysInMonth; i++) {
                LocalDate day = firstDayOfMonth.withDayOfMonth(i);
                
                BigDecimal dayRevenue = checkInBookings.stream()
                    .filter(b -> b.getCheckIn() != null && b.getCheckIn().equals(day))
                    .map(b -> b.getTotalPrice() != null ? b.getTotalPrice() : BigDecimal.ZERO)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                 long activeOnDay = (allActive != null) ? allActive.stream()
                    .filter(b -> b.getCheckIn() != null && b.getCheckOut() != null && !b.getCheckIn().isAfter(day) && !b.getCheckOut().isBefore(day))
                    .count() : 0;
                 
                 double dayOccupancy = (double) activeOnDay / 10 * 100; 

                Map<String, Object> dayData = new HashMap<>();
                dayData.put("date", String.format("%02d/%02d", day.getDayOfMonth(), day.getMonthValue()));
                dayData.put("revenue", dayRevenue);
                dayData.put("occupancy", dayOccupancy);
                dailyPerf.add(dayData);
            }
        }
        return dailyPerf;
    }
    
    private List<String> generateAlerts(double occupancyRate, BigDecimal thisMonth, BigDecimal lastMonth, BigDecimal target) {
        List<String> alerts = new ArrayList<>();
        if (thisMonth == null || lastMonth == null || target == null) return alerts;

        if (occupancyRate < 50) alerts.add("Ocupação baixa para o período (" + String.format("%.0f", occupancyRate) + "%)");
        if (thisMonth.compareTo(lastMonth) < 0) alerts.add("Receita abaixo do mês anterior (R$ " + lastMonth.toPlainString() + ")");
        if (thisMonth.compareTo(target) >= 0) alerts.add("Meta mensal atingida! Parabéns!");
        else {
             BigDecimal diff = target.subtract(thisMonth);
             if (diff.compareTo(BigDecimal.ZERO) > 0)
                alerts.add("Faltam R$ " + diff.toPlainString() + " para bater a meta mensal");
        }
        return alerts;
    }
}
