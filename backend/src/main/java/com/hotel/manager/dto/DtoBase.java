package com.hotel.manager.dto;

import com.hotel.manager.entity.Utilisateur;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

// ── Auth DTOs ─────────────────────────────────────────────────

@Data
class LoginRequestBase {
    @NotBlank(message = "Email obligatoire")
    @Email(message = "Email invalide")
    private String email;

    @NotBlank(message = "Mot de passe obligatoire")
    private String motDePasse;
}
