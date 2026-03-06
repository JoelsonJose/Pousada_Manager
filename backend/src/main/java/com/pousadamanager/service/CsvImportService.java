package com.pousadamanager.service;

import com.pousadamanager.model.Booking;
import com.pousadamanager.model.BookingStatus;
import com.pousadamanager.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.time.LocalDateTime;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

@Service
@RequiredArgsConstructor
public class CsvImportService {

    private final BookingRepository bookingRepository;

    public void saveBookings(MultipartFile file) {
        if (isExcelFile(file)) {
            saveBookingsFromExcel(file);
        } else {
            saveBookingsFromCsv(file);
        }
    }

    private boolean isExcelFile(MultipartFile file) {
        return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet".equals(file.getContentType()) ||
               file.getOriginalFilename() != null && file.getOriginalFilename().endsWith(".xlsx");
    }

    private void saveBookingsFromExcel(MultipartFile file) {
        try (java.io.InputStream inputStream = file.getInputStream();
             Workbook workbook = new XSSFWorkbook(inputStream)) {

            Sheet sheet = workbook.getSheetAt(0);
            List<Booking> bookings = new ArrayList<>();
            // DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd"); // Unused

            // Header mapping
            Row headerRow = sheet.getRow(0);
            java.util.Map<String, Integer> headerMap = new java.util.HashMap<>();
            for (Cell cell : headerRow) {
                String headerValue = cell.getStringCellValue().toLowerCase().trim();
                headerMap.put(headerValue, cell.getColumnIndex());
                System.out.println("Found Header: " + headerValue);
            }

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;

                try {
                    // Flexible Header Lookup - Maps to Portuguese Columns
                    Integer guestNameIdx = findColumnIndex(headerMap, "reserva", "guest_name", "nome", "hospede", "hóspede", "cliente");
                    Integer checkInIdx = findColumnIndex(headerMap, "data de entrada", "check_in", "entrada");
                    Integer checkOutIdx = findColumnIndex(headerMap, "data de saída", "check_out", "saida", "saída");
                    Integer roomTypeIdx = findColumnIndex(headerMap, "apartamento", "room_type", "quarto");
                    Integer priceIdx = findColumnIndex(headerMap, "total", "total_price", "valor");
                    Integer statusIdx = findColumnIndex(headerMap, "status", "estado", "situacao");
                    Integer sourceIdx = findColumnIndex(headerMap, "agência", "agencia", "source");
                    Integer guestsIdx = findColumnIndex(headerMap, "pessoas", "guests", "hospedes");
                    Integer createdAtIdx = findColumnIndex(headerMap, "data de criação", "created_at");

                    String guestName = getCellValue(row, guestNameIdx, false);
                    if (guestName == null || guestName.isEmpty()) {
                        String checkInVal = getCellValue(row, checkInIdx, true);
                        if (checkInVal != null && !checkInVal.isEmpty()) {
                             guestName = "Hóspede (Sem Nome)";
                        } else {
                             continue;
                        }
                    }

                    String roomVal = getCellValue(row, roomTypeIdx, false);
                    // String finalRoomNumber = (roomVal != null && !roomVal.isEmpty()) ? roomVal : "N/A"; // Now using roomNumber field directly
                    
                    // Dates
                    LocalDate checkIn = parseDate(getCellValue(row, checkInIdx, true));
                    LocalDate checkOut = parseDate(getCellValue(row, checkOutIdx, true));
                    BookingStatus status = parseStatus(getCellValue(row, statusIdx, false));

                    // Integers
                    Integer guests = parseInteger(getCellValue(row, guestsIdx, false));
                    
                    // DateTime
                    LocalDateTime createdAt = null;
                    if (createdAtIdx != null) {
                        try {
                             LocalDate cd = parseDate(getCellValue(row, createdAtIdx, true));
                             if (cd != null) {
                                 createdAt = cd.atStartOfDay();
                             }
                        } catch (Exception ignored) {}
                    }
                    
                    // Currency
                    BigDecimal totalPrice = parseCurrency(getCellValue(row, priceIdx, false));

                    Booking booking = Booking.builder()
                            .guestName(guestName)
                            .checkIn(checkIn)
                            .checkOut(checkOut)
                            .roomNumber(roomVal) // Mapping Apartamento -> Room Number
                            // .roomType(roomVal) // Transient/Read-only now
                            .totalPrice(totalPrice)
                            .source(sourceIdx != null ? getCellValue(row, sourceIdx, false) : "Direto")
                            .status(status)
                            .guests(guests)
                            .createdAt(createdAt)
                            .build();
                    
                    bookings.add(booking);

                } catch (Exception e) {
                    System.err.println("Row " + i + " skipped due to error: " + e.getMessage());
                }
            }
            System.out.println("Saving " + bookings.size() + " bookings to database...");
            bookingRepository.saveAll(bookings);
            System.out.println("Save complete!");

        } catch (IOException e) {
            throw new RuntimeException("Fail to parse Excel file: " + e.getMessage());
        }
    }

    private Integer findColumnIndex(java.util.Map<String, Integer> map, String... aliases) {
        for (String alias : aliases) {
            if (map.containsKey(alias)) return map.get(alias);
        }
        return null;
    }
    
    private Integer parseInteger(String val) {
        if (val == null) return null;
        try {
            String clean = val.replaceAll("[^0-9]", "");
            if (clean.isEmpty()) return null;
            return Integer.parseInt(clean);
        } catch (Exception e) {
            return null;
        }
    }

    private BookingStatus parseStatus(String statusStr) {
        if (statusStr == null || statusStr.isEmpty()) return BookingStatus.CONFIRMED; // Default
        String normalized = statusStr.trim().toUpperCase();
        if (normalized.contains("PEND")) return BookingStatus.PENDING;
        if (normalized.contains("CANC")) return BookingStatus.CANCELLED;
        return BookingStatus.CONFIRMED;
    }
    
    private String getCellValue(Row row, Integer columnIndex, boolean isDate) {
        if (columnIndex == null) return "";
        Cell cell = row.getCell(columnIndex);
        if (cell == null) return "";
        
        try {
            if (isDate && cell.getCellType() == CellType.NUMERIC) {
                 if (DateUtil.isCellDateFormatted(cell)) {
                     return cell.getLocalDateTimeCellValue().toLocalDate().toString();
                 }
                 double val = cell.getNumericCellValue();
                 if (val > 30000 && val < 60000) {
                     return LocalDate.of(1899, 12, 30).plusDays((long) val).toString();
                 }
            }
            
            switch (cell.getCellType()) {
                case STRING: return cell.getStringCellValue();
                case NUMERIC: 
                    if (DateUtil.isCellDateFormatted(cell)) {
                        return cell.getLocalDateTimeCellValue().toLocalDate().toString();
                    }
                    double val = cell.getNumericCellValue();
                    if (val == (long) val) {
                        return String.format("%d", (long) val);
                    }
                    return String.valueOf(val);
                case BOOLEAN: return String.valueOf(cell.getBooleanCellValue());
                case FORMULA:
                     try {
                         return cell.getStringCellValue();
                     } catch (Exception e) {
                         return String.valueOf(cell.getNumericCellValue());
                     }
                default: return "";
            }
        } catch (Exception e) {
            return "";
        }
    }
    
    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.trim().isEmpty()) return LocalDate.now();
        String cleaned = dateStr.trim();
        
        if (cleaned.matches("\\d+")) {
            try {
                long serial = Long.parseLong(cleaned);
                if (serial > 30000 && serial < 60000) {
                     return LocalDate.of(1899, 12, 30).plusDays(serial);
                }
            } catch (NumberFormatException ignored) {}
        }

        List<DateTimeFormatter> formatters = List.of(
            DateTimeFormatter.ofPattern("dd/MM/yyyy"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd"),
            DateTimeFormatter.ofPattern("dd-MM-yyyy"),
            DateTimeFormatter.ofPattern("d/M/yyyy"),
            DateTimeFormatter.ofPattern("d-M-yyyy"),
            DateTimeFormatter.ofPattern("dd/MM/yy"),
            DateTimeFormatter.ofPattern("MM/dd/yyyy")
        );

        for (DateTimeFormatter formatter : formatters) {
            try {
                return LocalDate.parse(cleaned, formatter);
            } catch (Exception ignored) {}
        }
        
        // Simple manual parsing backup
        try {
            if (cleaned.length() >= 8 && cleaned.contains("/")) { 
                 String[] parts = cleaned.split("/");
                 if (parts.length == 3) {
                     int p1 = Integer.parseInt(parts[0]);
                     int p2 = Integer.parseInt(parts[1]);
                     int p3 = Integer.parseInt(parts[2]);
                     if (p3 < 100) p3 += 2000;
                     return LocalDate.of(p3, p2, p1);
                 }
            }
            return LocalDate.parse(cleaned);
        } catch (Exception ignored) {}

        return LocalDate.now();
    }

    private BigDecimal parseCurrency(String value) {
        if (value == null || value.isEmpty()) return BigDecimal.ZERO;
        try {
            String cleanValue = value.replaceAll("[^\\d,.-]", "");
            if (cleanValue.isEmpty()) return BigDecimal.ZERO;

            int lastComma = cleanValue.lastIndexOf(',');
            int lastDot = cleanValue.lastIndexOf('.');

            if (lastComma > lastDot) {
                 cleanValue = cleanValue.replace(".", "").replace(",", ".");
            } else if (lastComma != -1 && lastDot != -1) {
                 cleanValue = cleanValue.replace(",", "");
            } else if (lastComma != -1) {
                 cleanValue = cleanValue.replace(",", ".");
            }
            return new BigDecimal(cleanValue);
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }

    private void saveBookingsFromCsv(MultipartFile file) {
        try (BufferedReader fileReader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));
             CSVParser csvParser = new CSVParser(fileReader,
                     CSVFormat.DEFAULT.withFirstRecordAsHeader().withIgnoreHeaderCase().withTrim())) {

            List<Booking> bookings = new ArrayList<>();
            java.util.Map<String, Integer> headerMap = csvParser.getHeaderMap();
            
            String guestNameHeader = findHeader(headerMap, "reserva", "guest_name", "nome", "hospede");
            String checkInHeader = findHeader(headerMap, "data de entrada", "check_in", "entrada");
            String checkOutHeader = findHeader(headerMap, "data de saída", "check_out", "saida");
            String roomTypeHeader = findHeader(headerMap, "apartamento", "room_type", "quarto");
            String priceHeader = findHeader(headerMap, "total", "total_price", "valor");
            String statusHeader = findHeader(headerMap, "status", "estado");
            String sourceHeader = findHeader(headerMap, "agência", "agencia", "source");
            String guestsHeader = findHeader(headerMap, "pessoas", "guests", "hospedes");
            String createdAtHeader = findHeader(headerMap, "data de criação", "created_at");

            for (CSVRecord csvRecord : csvParser.getRecords()) {
                try {
                    String guestName = getMappedValue(csvRecord, guestNameHeader);
                    String checkInStr = getMappedValue(csvRecord, checkInHeader);
                    
                    if (guestName == null || guestName.isEmpty()) {
                         if (checkInStr != null && !checkInStr.isEmpty()) {
                              guestName = "Hóspede (Sem Nome)";
                         } else {
                              continue;
                         }
                    }

                    BookingStatus status = parseStatus(getMappedValue(csvRecord, statusHeader));
                    LocalDate checkIn = parseDate(checkInStr);
                    LocalDate checkOut = parseDate(getMappedValue(csvRecord, checkOutHeader));
                    Integer guests = parseInteger(getMappedValue(csvRecord, guestsHeader));
                    
                    LocalDateTime createdAt = null;
                    String createdAtStr = getMappedValue(csvRecord, createdAtHeader);
                    if (createdAtStr != null && !createdAtStr.isEmpty()) {
                         LocalDate cd = parseDate(createdAtStr);
                         if (cd != null) createdAt = cd.atStartOfDay();
                    }

                    Booking booking = Booking.builder()
                            .guestName(guestName)
                            .checkIn(checkIn)
                            .checkOut(checkOut)
                            .roomNumber(getMappedValue(csvRecord, roomTypeHeader, "N/A")) // Map Apartamento -> roomNumber
                            .totalPrice(parseCurrency(getMappedValue(csvRecord, priceHeader)))
                            .source(getMappedValue(csvRecord, sourceHeader, "Direto"))
                            .status(status)
                            .guests(guests)
                            .createdAt(createdAt)
                            .build();

                    bookings.add(booking);
                } catch (Exception e) {
                    System.err.println("Error parsing CSV row: " + e.getMessage());
                }
            }

            bookingRepository.saveAll(bookings);
            System.out.println("Imported " + bookings.size() + " bookings from CSV.");

        } catch (IOException e) {
             throw new RuntimeException("fail to parse CSV file: " + e.getMessage());
        }
    }

    private String findHeader(java.util.Map<String, Integer> headerMap, String... aliases) {
        for (String alias : aliases) {
            for (String header : headerMap.keySet()) {
                if (header.equalsIgnoreCase(alias)) {
                    return header;
                }
            }
        }
        return null;
    }

    private String getMappedValue(CSVRecord record, String header) {
        return getMappedValue(record, header, null);
    }

    private String getMappedValue(CSVRecord record, String header, String defaultValue) {
        if (header != null && record.isMapped(header)) {
            String val = record.get(header);
            return (val != null && !val.trim().isEmpty()) ? val.trim() : defaultValue;
        }
        return defaultValue;
    }
}
