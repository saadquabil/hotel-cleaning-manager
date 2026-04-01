package com.hotel.manager.dto;

import com.hotel.manager.entity.TacheNettoyage;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import java.time.LocalDate;

@Data
public class TacheRequest {
    @NotNull(message = "La date est obligatoire")
    @FutureOrPresent(message = "La date ne peut pas être antérieure à aujourd'hui")
    private LocalDate date;

    @NotNull(message = "Le type de tâche est obligatoire")
    private TacheNettoyage.TypeTache typeTache;

    @NotNull(message = "La chambre est obligatoire")
    @Positive(message = "L'identifiant de la chambre doit être un nombre positif")
    private Long chambreId;
}
