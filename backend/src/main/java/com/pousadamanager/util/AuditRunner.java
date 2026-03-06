package com.pousadamanager.util;

import com.pousadamanager.repository.BookingRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Component
public class AuditRunner implements CommandLineRunner {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        // Write results to file for verification
        try (java.io.PrintWriter writer = new java.io.PrintWriter("audit_result.txt")) {
            writer.println("====== STARTING FINANCIAL AUDIT ======");
            
            // FORCE UPDATE to fix total_price
            int updated = jdbcTemplate.update("""
                UPDATE bookings
                SET total_price = CASE 
                      WHEN "Total" IS NULL OR "Total" = '' OR "Total" LIKE '%-%' THEN 0.00
                      ELSE CAST(REPLACE(REPLACE(REPLACE("Total", 'R$', ''), ' ', ''), ',', '') AS NUMERIC)
                    END
                WHERE "Total" IS NOT NULL
            """);
            writer.println("Forced Update Count: " + updated);
            
            // 1. Check Total Count via JPA
            long jpaCount = bookingRepository.count();
            writer.println("JPA Record Count: " + jpaCount);

            // 2. Check Native Count
            Long nativeCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM bookings", Long.class);
            writer.println("Native SQL Count: " + nativeCount);
            
            // 4. Check Sum of Clean Column
            try {
                BigDecimal sumClean = jdbcTemplate.queryForObject("SELECT SUM(total_price) FROM bookings", BigDecimal.class);
                writer.println("SQL SUM(total_price) [Clean Column]: " + sumClean);
                
                // Check September 2026 specifically
                String sept2026Sql = "SELECT SUM(total_price) FROM bookings WHERE check_in >= '2026-09-01' AND check_in <= '2026-09-30'";
                BigDecimal septTv = jdbcTemplate.queryForObject(sept2026Sql, BigDecimal.class);
                writer.println("SEPTEMBER 2026 REVENUE: " + septTv + " (Expected: ~113.232,64)");
                
                // Sample Data Inspection
                List<Map<String, Object>> samples = jdbcTemplate.queryForList("SELECT guest_name, check_in, total_price, \"Total\" FROM bookings LIMIT 5");
                writer.println("\n--- SAMPLE ROWS ---");
                for(Map<String, Object> row : samples) {
                    writer.println(row);
                }
                
                // Duplicate Group Inspection
                String dupQuery = "SELECT guest_name, check_in, COUNT(*) as c FROM bookings GROUP BY guest_name, check_in HAVING COUNT(*) > 1 ORDER BY c DESC LIMIT 5";
                List<Map<String, Object>> dups = jdbcTemplate.queryForList(dupQuery);
                writer.println("\n--- TOP DUPLICATE GROUPS ---");
                for(Map<String, Object> d : dups) {
                    writer.println(d);
                }

            } catch (Exception e) {
                writer.println("SQL SUM(total_price) FAILED: " + e.getMessage());
            }
            writer.println("====== AUDIT COMPLETE ======");
        } catch (Exception e) {
            e.printStackTrace();
        }
        
        // 5. Check Java Sum (What Dashboard sees)
        /*
        try {
            BigDecimal javaSum = bookingRepository.findAll().stream()
                .map(b -> b.getTotalPrice() != null ? b.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            System.out.println("JPA Java Sum (Current Logic): " + javaSum);
        } catch (Exception e) {
             System.out.println("JPA Sum FAILED: " + e.getMessage());
        }
        */

        System.out.println("====== AUDIT COMPLETE ======");
    }
}
