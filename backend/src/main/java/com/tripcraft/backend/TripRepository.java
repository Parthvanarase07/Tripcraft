package com.tripcraft.backend;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface TripRepository extends MongoRepository<Trip, String> {
    List<Trip> findAllByOwnerId(String ownerId);
    Optional<Trip> findByIdAndOwnerId(String id, String ownerId);
}
