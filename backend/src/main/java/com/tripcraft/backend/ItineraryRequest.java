
package com.tripcraft.backend;

public record ItineraryRequest(
    String destination,
    String startDate,
    String endDate,
    int travelers,
    double budget,
    String interests
) {}
