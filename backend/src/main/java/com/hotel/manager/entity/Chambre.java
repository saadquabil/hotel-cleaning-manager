package com.hotel.manager.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "chambre")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Chambre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String numero;

    @Column(nullable = false)
    private Integer etage;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeChambre type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private EtatChambre etat = EtatChambre.PROPRE;

    public enum TypeChambre {
        SIMPLE, DOUBLE, SUITE, DELUXE
    }

    public enum EtatChambre {
        PROPRE, SALE, EN_COURS, HORS_SERVICE
    }
}
