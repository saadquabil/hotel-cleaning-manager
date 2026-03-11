package com.hotel.manager.dto;

import com.hotel.manager.entity.Utilisateur;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Nom obligatoire")
    private String nom;

    @NotBlank(message = "Email obligatoire")
    @Email(message = "Email invalide")
    private String email;

    @NotBlank(message = "Mot de passe obligatoire")
    @Size(min = 4, message = "Mot de passe: minimum 4 caracteres")
    private String motDePasse;

    private Utilisateur.Role role = Utilisateur.Role.AGENT;
}
