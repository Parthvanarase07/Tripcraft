
package com.tripcraft.backend;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class ItineraryService {

    @Value("${gemini.api-key:}")
    private String apiKey;

    @Value("${gemini.model:gemini-2.5-flash}")
    private String model;

    private final RestClient restClient;

    public ItineraryService() {
        this.restClient = RestClient.builder().build();
    }

    public ItineraryResponse generate(ItineraryRequest request) {

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                "Gemini API key is not configured."
            );
        }

        String interests = request.interests() == null
                || request.interests().isBlank()
                ? "General sightseeing"
                : request.interests();

        String prompt = """
            You are TripCraft, a helpful travel-planning assistant.

            Create a practical day-by-day itinerary.

            Destination: %s
            Start date: %s
            End date: %s
            Travelers: %d
            Total budget in INR: %.2f
            Interests: %s

            Requirements:
            - Organize the plan by day.
            - Include morning, afternoon and evening activities.
            - Give estimated costs in Indian rupees.
            - Try to keep the plan within the total budget.
            - Include food, transport and accommodation estimates.
            - Tailor activities to the travel interests.
            - Do not claim prices, opening hours or bookings are verified.
            - Include a budget summary and useful travel tips.
            - Use readable headings and lists.
            """.formatted(
                request.destination(),
                request.startDate(),
                request.endDate(),
                request.travelers(),
                request.budget(),
                interests
            );

        Map<String, Object> body = Map.of(
            "contents", List.of(
                Map.of(
                    "parts", List.of(
                        Map.of("text", prompt)
                    )
                )
            )
        );

        Map<?, ?> response = restClient.post()
            .uri(
                "https://generativelanguage.googleapis.com/v1beta/models/"
                    + model + ":generateContent"
            )
            .header("x-goog-api-key", apiKey)
            .contentType(MediaType.APPLICATION_JSON)
            .body(body)
            .retrieve()
            .body(Map.class);

        if (response == null) {
            throw new IllegalStateException(
                "Gemini returned an empty response."
            );
        }

        Object candidatesObject = response.get("candidates");

        if (!(candidatesObject instanceof List<?> candidates)
                || candidates.isEmpty()
                || !(candidates.get(0) instanceof Map<?, ?> candidate)) {
            throw new IllegalStateException(
                "Gemini did not return itinerary content."
            );
        }

        Object contentObject = candidate.get("content");

        if (!(contentObject instanceof Map<?, ?> content)
                || !(content.get("parts") instanceof List<?> parts)
                || parts.isEmpty()
                || !(parts.get(0) instanceof Map<?, ?> part)
                || !(part.get("text") instanceof String itinerary)
                || itinerary.isBlank()) {
            throw new IllegalStateException(
                "Gemini returned an empty itinerary."
            );
        }

        return new ItineraryResponse(itinerary);
    }
}
