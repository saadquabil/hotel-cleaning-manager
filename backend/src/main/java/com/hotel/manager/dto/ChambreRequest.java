package com.hotel.manager.dto;

import com.hotel.manager.entity.Chambre;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ChambreRequest {
    @NotBlank(message = "Numero obligatoire")
    private String numero;

    @NotNull @Min(0)
    private Integer etage;

    @NotNull
    private Chambre.TypeChambre type;

    private Chambre.EtatChambre etat;
}
