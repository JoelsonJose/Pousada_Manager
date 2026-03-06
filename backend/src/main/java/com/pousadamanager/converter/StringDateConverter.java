package com.pousadamanager.converter;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Converter
public class StringDateConverter implements AttributeConverter<LocalDate, String> {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final Logger logger = LoggerFactory.getLogger(StringDateConverter.class);

    @Override
    public String convertToDatabaseColumn(LocalDate attribute) {
        if (attribute == null) {
            return null;
        }
        return attribute.format(FORMATTER);
    }

    @Override
    public LocalDate convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.trim().isEmpty()) {
            return null;
        }
        
        logger.trace("Attempting to parse date from DB: '{}'", dbData);
        
        try {
            // "d/M/yyyy" handles both "01/01/2020" and "1/1/2020"
            return LocalDate.parse(dbData.trim(), java.time.format.DateTimeFormatter.ofPattern("d/M/yyyy"));
        } catch (java.time.format.DateTimeParseException e) {
            logger.error("Error parsing date string: '{}'. Exception: {}", dbData, e.getMessage());
            return null;
        }
    }
}
