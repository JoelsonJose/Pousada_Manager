package com.pousadamanager.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "rooms")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "number", nullable = false, unique = true)
    private String number;

    @Column(name = "type", nullable = false)
    private String type; // e.g., "Suíte", "Standard"

    @Column(name = "status", nullable = false)
    private String status; // e.g., "Disponível", "Ocupado"

    @Column(name = "last_cleaned")
    private LocalDateTime lastCleaned;

    @Transient
    private String currentGuest;

    @Transient
    private String nextBooking;
}
