package com.hotel.manager.dto;

import com.hotel.manager.entity.Utilisateur;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UtilisateurRequest {
    @NotBlank(message = "Nom obligatoire")
    private String nom;

    @NotBlank(message = "Email obligatoire")
    @Email(message = "Format d'email invalide")
    private String email;

    private String motDePasse;

    @NotNull(message = "Le rôle est obligatoire")
    private Utilisateur.Role role;
}
