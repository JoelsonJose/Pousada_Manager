package com.pousadamanager.repository;

import com.pousadamanager.model.Booking;
import com.pousadamanager.model.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByCheckInBetweenAndStatus(LocalDate start, LocalDate end, BookingStatus status);

    List<Booking> findByStatus(BookingStatus status);
}
