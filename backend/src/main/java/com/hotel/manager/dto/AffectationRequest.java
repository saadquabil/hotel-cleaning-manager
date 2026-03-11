package com.hotel.manager.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class AffectationRequest {
    @NotNull
    private LocalDate dateAffectation;

    private String commentaire;

    @NotNull
    private Long agentId;

    @NotNull
    private Long tacheId;
}
