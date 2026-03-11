package com.hotel.manager.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class AffectationResponse {
    private Long id;
    private LocalDate dateAffectation;
    private String commentaire;
    private Long agentId;
    private String agentNom;
    private String agentEmail;
    private Long chambreId;
    private String chambreNumero;
    private Integer chambreEtage;
    private String etatChambre;
    private Long tacheId;
    private String typeTache;
    private String statutTache;
}
