package com.pousadamanager.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // "Reserva" seems to contain the guest name/ID in the user's data
    @Column(name = "\"Reserva\"")
    private String guestName;

    @Convert(converter = com.pousadamanager.converter.StringDateConverter.class)
    @Column(name = "\"Data de entrada\"")
    private LocalDate checkIn;

    @Convert(converter = com.pousadamanager.converter.StringDateConverter.class)
    @Column(name = "\"Data de saída\"")
    private LocalDate checkOut;

    // "Apartamento" maps to room number/type contextually
    @Column(name = "\"Apartamento\"")
    private String roomNumber;

    // Redundant mapping, reusing "Apartamento" but strictly distinct field in Java
    // mapped to same column might cause issues on write. 
    // Best practice: Map once. I'll make roomType transient or read-only if possible, 
    // or map to a different column if it exists. User said "Apartamento" -> "13". 
    // The JSON output showed "room_type": "13". 
    // I will map `roomType` to `insertable=false, updatable=false` check
    @Column(name = "\"Apartamento\"", insertable = false, updatable = false)
    private String roomType;

    @Convert(converter = com.pousadamanager.converter.StringCurrencyConverter.class)
    @Column(name = "\"Total\"")
    private BigDecimal totalPrice;

    @Column(name = "\"Agência\"")
    private String source; 

    // Status might be null in legacy data, defaulting to CONFIRMED in getter/setter logic if needed
    // or we assume "Estado" column exists? User didn't show "Estado" in the list of cols but JSON had "Estado": null.
    // I will map to "Estado"
    @Convert(converter = com.pousadamanager.converter.BookingStatusConverter.class)
    @Column(name = "\"Estado\"")
    private BookingStatus status;

    @Convert(converter = com.pousadamanager.converter.StringIntegerConverter.class)
    @Column(name = "\"Pessoas\"")
    private Integer guests;

    @Convert(converter = com.pousadamanager.converter.StringLocalDateTimeConverter.class)
    @Column(name = "\"Data de criação\"")
    private LocalDateTime createdAt;
}
