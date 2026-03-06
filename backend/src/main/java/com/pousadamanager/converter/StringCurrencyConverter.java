package com.pousadamanager.converter;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.math.BigDecimal;

@Converter
public class StringCurrencyConverter implements AttributeConverter<BigDecimal, String> {

    @Override
    public String convertToDatabaseColumn(BigDecimal attribute) {
        if (attribute == null) {
            return null;
        }
        // Format as simple string for storage if needed, or keep as is.
        // User wants original format, likely "R$ 1.234,56"
        // We will store as "R$ X.XXX,XX"
        return "R$ " + String.format("%,.2f", attribute).replace(".", "v").replace(",", ".").replace("v", ",");
    }

    @Override
    public BigDecimal convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isEmpty()) {
            return BigDecimal.ZERO;
        }
        try {
            // Robust cleanup: remove all non-numeric/comma/dot/minus characters
            String cleanValue = dbData.replaceAll("[^\\d,.-]", "");
            
            if (cleanValue.isEmpty()) return BigDecimal.ZERO;

            int lastComma = cleanValue.lastIndexOf(',');
            int lastDot = cleanValue.lastIndexOf('.');

            if (lastComma > lastDot) {
                 // BR format: 1.234,56 -> 1234.56
                 cleanValue = cleanValue.replace(".", "").replace(",", ".");
            } else if (lastComma != -1 && lastDot != -1) {
                 // US format: 1,234.56 -> 1234.56
                 cleanValue = cleanValue.replace(",", "");
            } else if (lastComma != -1) {
                 // Only comma: 100,50 -> 100.50
                 cleanValue = cleanValue.replace(",", ".");
            }
            
            return new BigDecimal(cleanValue);
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }
}
