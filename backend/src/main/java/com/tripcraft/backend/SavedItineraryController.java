package com.tripcraft.backend;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.security.Principal;
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/itineraries")
public class SavedItineraryController {
    private final SavedItineraryRepository repository;

    public SavedItineraryController(SavedItineraryRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<SavedItinerary> getAllItineraries(Principal principal) {
        return repository.findAllByOwnerIdOrderByCreatedAtDesc(principal.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SavedItinerary saveItinerary(@RequestBody SavedItinerary itinerary, Principal principal) {
        if (itinerary.getDestination() == null || itinerary.getDestination().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Destination is required.");
        }
        if (itinerary.getItinerary() == null || itinerary.getItinerary().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Generated itinerary is required.");
        }
        itinerary.setId(null);
        itinerary.setOwnerId(principal.getName());
        itinerary.setCreatedAt(Instant.now());
        return repository.save(itinerary);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteItinerary(@PathVariable String id, Principal principal) {
        SavedItinerary itinerary = repository.findByIdAndOwnerId(id, principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Saved itinerary not found."));
        repository.delete(itinerary);
    }
}
