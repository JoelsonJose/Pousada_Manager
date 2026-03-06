package com.pousadamanager.controller;

import com.pousadamanager.dto.DashboardMetricsDto;
import com.pousadamanager.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/metrics")
    public ResponseEntity<DashboardMetricsDto> getDashboardMetrics(
            @org.springframework.web.bind.annotation.RequestParam(name = "month", required = false) Integer month,
            @org.springframework.web.bind.annotation.RequestParam(name = "year", required = false) Integer year) {
        return ResponseEntity.ok(dashboardService.getDashboardMetrics(month, year));
    }
}
