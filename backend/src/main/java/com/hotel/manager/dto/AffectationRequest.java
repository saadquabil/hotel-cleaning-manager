package com.hotel.manager.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import java.time.LocalDate;

@Data
public class AffectationRequest {
    @NotNull(message = "La date d'affectation est obligatoire")
    @FutureOrPresent(message = "La date ne peut pas être antérieure à aujourd'hui")
    private LocalDate dateAffectation;

    private String commentaire;

    @NotNull(message = "L'agent est obligatoire")
    @Positive(message = "L'identifiant de l'agent doit être un nombre positif")
    private Long agentId;

    @NotNull(message = "La tâche est obligatoire")
    @Positive(message = "L'identifiant de la tâche doit être un nombre positif")
    private Long tacheId;
}
