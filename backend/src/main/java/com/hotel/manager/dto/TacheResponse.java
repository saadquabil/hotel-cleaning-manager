package com.hotel.manager.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class TacheResponse {
    private Long id;
    private LocalDate date;
    private String typeTache;
    private String statut;
    private Long chambreId;
    private String chambreNumero;
    private Integer chambreEtage;
}
