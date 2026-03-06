package com.pousadamanager.controller;

import com.pousadamanager.model.Booking;
import com.pousadamanager.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/debug")
@RequiredArgsConstructor
public class DebugController {

    private final BookingRepository bookingRepository;

    @GetMapping("/bookings")
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }
    
    @GetMapping("/info")
    public Map<String, Object> getInfo() {
        long count = bookingRepository.count();
        List<Booking> first5 = bookingRepository.findAll().stream().limit(5).collect(Collectors.toList());
        return Map.of("count", count, "sample", first5);
    }
}
