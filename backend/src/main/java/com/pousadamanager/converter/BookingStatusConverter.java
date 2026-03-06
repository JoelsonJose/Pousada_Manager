package com.pousadamanager.converter;

import com.pousadamanager.model.BookingStatus;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class BookingStatusConverter implements AttributeConverter<BookingStatus, String> {

    @Override
    public String convertToDatabaseColumn(BookingStatus attribute) {
        if (attribute == null) {
            return "Confirmado"; // Default
        }
        return switch (attribute) {
            case CONFIRMED -> "Confirmado";
            case PENDING -> "Pendente";
            case CANCELLED -> "Cancelado";
        };
    }

    @Override
    public BookingStatus convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.trim().isEmpty()) {
            return BookingStatus.CONFIRMED;
        }
        
        String upper = dbData.trim().toUpperCase();
        
        if (upper.contains("CANCEL") || upper.contains("CANCELADO")) {
            return BookingStatus.CANCELLED;
        } else if (upper.contains("PEND") || upper.contains("PENDENTE")) {
            return BookingStatus.PENDING;
        } else {
            return BookingStatus.CONFIRMED; // Default includes "Confirmado", "OK", etc.
        }
    }
}
