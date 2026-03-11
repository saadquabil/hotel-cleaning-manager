package com.hotel.manager.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UtilisateurResponse {
    private Long id;
    private String nom;
    private String email;
    private String role;
    private LocalDateTime createdAt;
}
