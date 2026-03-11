package com.hotel.manager.dto;

import com.hotel.manager.entity.TacheNettoyage;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class TacheRequest {
    @NotNull
    private LocalDate date;

    @NotNull
    private TacheNettoyage.TypeTache typeTache;

    @NotNull
    private Long chambreId;
}
