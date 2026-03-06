package com.pousadamanager.service;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@org.springframework.context.annotation.DependsOn("schemaSetupService")
public class DataCleanupService {

    private final JdbcTemplate jdbcTemplate;

    @PostConstruct
    @Transactional
    public void cleanup() {
        System.out.println("Starting Data Cleanup (Duplicate Removal)...");
        removeDuplicates();
        System.out.println("Data Cleanup Complete.");
    }

    private void removeDuplicates() {
        // Strategy: Keep the row with the LOWEST ID (created first) for each logical duplicate group
        // Logical Key: guest_name, check_in, room_number, total_price
        
        String countQuery = """
            SELECT COUNT(*) FROM bookings
        """;
        Long initialCount = jdbcTemplate.queryForObject(countQuery, Long.class);
        System.out.println("Initial Record Count: " + initialCount);

        String duplicateQuery = """
            DELETE FROM bookings a USING bookings b
            WHERE a.id > b.id
            AND a.guest_name = b.guest_name
            AND a.check_in = b.check_in
            AND a.total_price = b.total_price
            AND a.room_number = b.room_number
        """;

        try {
            int deleted = jdbcTemplate.update(duplicateQuery);
            System.out.println("Removed " + deleted + " duplicate records.");
            
            Long finalCount = jdbcTemplate.queryForObject(countQuery, Long.class);
            System.out.println("Final Record Count: " + finalCount);
            
        } catch (Exception e) {
            System.err.println("Duplicate removal failed: " + e.getMessage());
        }
    }
}
