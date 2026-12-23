
package com.tripcraft.backend;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/ai")
public class ItineraryController {

    private final ItineraryService itineraryService;

    public ItineraryController(ItineraryService itineraryService) {
        this.itineraryService = itineraryService;
    }

    @PostMapping("/itinerary")
    public ItineraryResponse generateItinerary(
            @RequestBody ItineraryRequest request) {

        if (request.destination() == null
                || request.destination().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Destination is required."
            );
        }

        if (request.startDate() == null
                || request.endDate() == null
                || request.endDate().compareTo(request.startDate()) < 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Please provide valid travel dates."
            );
        }

        if (request.travelers() < 1
                || request.travelers() > 50
                || request.budget() <= 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Please provide a valid traveler count and budget."
            );
        }

        try {
            return itineraryService.generate(request);
        } catch (org.springframework.web.client.RestClientException ex) {
            ex.printStackTrace(); // Temporary diagnostic
            throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Could not generate an itinerary. Check Gemini API access and try again."
            );
        } catch (IllegalStateException ex) {
            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                ex.getMessage()
            );
        }
    }
}
