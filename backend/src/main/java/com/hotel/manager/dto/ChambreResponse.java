package com.hotel.manager.dto;

import lombok.Data;

@Data
public class ChambreResponse {
    private Long id;
    private String numero;
    private Integer etage;
    private String type;
    private String etat;
}
