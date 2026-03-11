package com.hotel.manager.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class StatutUpdateRequest {
    @NotBlank
    private String statut;
}
