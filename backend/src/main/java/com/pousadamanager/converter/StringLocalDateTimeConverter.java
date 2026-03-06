package com.pousadamanager.converter;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

@Converter
public class StringLocalDateTimeConverter implements AttributeConverter<LocalDateTime, String> {
    
    // Trying common format, might need adjustment based on exact DB data
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    @Override
    public String convertToDatabaseColumn(LocalDateTime attribute) {
        if (attribute == null) {
            return null;
        }
        return attribute.format(FORMATTER);
    }

    @Override
    public LocalDateTime convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.trim().isEmpty()) {
            return null;
        }
        try {
            return LocalDateTime.parse(dbData.trim(), FORMATTER);
        } catch (DateTimeParseException e) {
             // Fallback or just return null
             try {
                 // Try date only if time fails
                 return LocalDate.parse(dbData.trim(), DateTimeFormatter.ofPattern("dd/MM/yyyy")).atStartOfDay();
             } catch (Exception ex) {
                 return null;
             }
        }
    }
}
