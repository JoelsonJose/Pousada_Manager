package com.pousadamanager.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
public class DashboardMetricsDto {
    private BigDecimal totalRevenueLastMonth;
    private BigDecimal totalRevenueThisMonth;
    private double occupancyRate;
    private long activeBookingsCount;
    private BigDecimal projectedRevenueNext30Days;
    private BigDecimal projectedRevenueEndOfQuarter;
    private BigDecimal projectedRevenueHighSeason;
    
    private List<ChartDataPoint> revenueVsProjectionChartData;
    
    // New fields for Redesign
    private List<Map<String, Object>> weeklyPerformance; // Day -> Revenue, Occupancy
    private List<Map<String, Object>> weeklyComparativePerformance; // label + values for multi-year compare
    private Map<Integer, BigDecimal> yearOverYearRevenue; // Year -> Total
    private Map<String, Double> revenueByChannel; // Source -> Percentage
    private List<String> alerts; // List of text alerts
    
    // Financial Intelligence Fields
    private BigDecimal yearlyRevenueCurrent;
    private BigDecimal yearlyRevenueTarget;
    private BigDecimal monthlyRevenueTarget;
    private List<Map<String, Object>> topChannels; // {name, revenue, percentage}
    private List<Map<String, Object>> seasonalityInsights; // {event, date, expectationOccupancy}

    @Data
    @Builder
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class ChartDataPoint {
        private String date;
        private BigDecimal revenue;
        private BigDecimal projection;
    }
}
