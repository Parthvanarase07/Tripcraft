package com.tripcraft.backend;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface SavedItineraryRepository extends MongoRepository<SavedItinerary, String> {
    List<SavedItinerary> findAllByOwnerIdOrderByCreatedAtDesc(String ownerId);
    Optional<SavedItinerary> findByIdAndOwnerId(String id, String ownerId);
}
