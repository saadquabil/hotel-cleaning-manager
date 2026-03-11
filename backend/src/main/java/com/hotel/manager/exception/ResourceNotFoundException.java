package com.hotel.manager.exception;

public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String resource, Long id) {
        super(resource + " introuvable avec l'ID : " + id);
    }
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
