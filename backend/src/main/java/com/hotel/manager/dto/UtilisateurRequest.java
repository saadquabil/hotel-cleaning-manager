package com.hotel.manager.dto;

import com.hotel.manager.entity.Utilisateur;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UtilisateurRequest {
    @NotBlank(message = "Nom obligatoire")
    private String nom;

    @NotBlank @Email
    private String email;

    private String motDePasse;

    @NotNull
    private Utilisateur.Role role;
}
