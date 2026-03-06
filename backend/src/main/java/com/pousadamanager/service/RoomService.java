package com.pousadamanager.service;

import com.pousadamanager.model.Room;
import com.pousadamanager.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;
    private final com.pousadamanager.repository.BookingRepository bookingRepository;

    public List<Room> findAllRooms(java.time.LocalDate viewDate) {
        List<Room> rooms = roomRepository.findAll();
        java.time.LocalDate targetDate = (viewDate != null) ? viewDate : java.time.LocalDate.now();
        
        // Fetch all confirmed bookings and filter in memory
        List<com.pousadamanager.model.Booking> allConfirmed = bookingRepository.findByStatus(com.pousadamanager.model.BookingStatus.CONFIRMED);
        
        List<com.pousadamanager.model.Booking> activeBookings = allConfirmed.stream()
                .filter(b -> b.getCheckOut() != null && !b.getCheckOut().isBefore(targetDate))
                .toList();

        // Create a map for quick lookup: RoomNumber -> Booking
        java.util.Map<String, com.pousadamanager.model.Booking> bookingMap = activeBookings.stream()
                .filter(b -> b.getRoomNumber() != null)
                .collect(java.util.stream.Collectors.toMap(com.pousadamanager.model.Booking::getRoomNumber, b -> b, (b1, b2) -> b1));

        for (Room room : rooms) {
            com.pousadamanager.model.Booking booking = bookingMap.get(room.getNumber());
            if (booking != null) {
                room.setStatus("Ocupado");
                room.setCurrentGuest(booking.getGuestName());
                room.setNextBooking("Check-out: " + booking.getCheckOut());
            } else {
                 // Logic for Next Booking if room is free could go here (complex query)
                 // detailed logic omitted for MVP speed, just handling active occupancy
            }
        }
        return rooms;
    }

    public Room updateRoomStatus(Long id, String status) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Room not found with id: " + id));
        room.setStatus(status);
        if ("Limpeza".equalsIgnoreCase(status)) {
             // Logic to set last cleaned could go here, or handled by frontend sending it
        }
        return roomRepository.save(room);
    }
    
    public Room createRoom(Room room) {
        return roomRepository.save(room);
    }
}
