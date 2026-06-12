package org.athlete.exception;

public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }

    public static ResourceNotFoundException athlete(Long id) {
        return new ResourceNotFoundException("Athlete not found with id: " + id);
    }

    public static ResourceNotFoundException session(Long id) {
        return new ResourceNotFoundException("Practice session not found with id: " + id);
    }

    public static ResourceNotFoundException reflection(Long id) {
        return new ResourceNotFoundException("Reflection not found with id: " + id);
    }
}
