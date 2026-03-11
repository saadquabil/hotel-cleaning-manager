package com.hotel.manager.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "tache_nettoyage")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TacheNettoyage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate date;

    @Enumerated(EnumType.STRING)
    @Column(name = "type_tache", nullable = false)
    private TypeTache typeTache;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutTache statut = StatutTache.PLANIFIEE;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "chambre_id", nullable = false)
    private Chambre chambre;

    public enum TypeTache {
        NETTOYAGE_STANDARD, NETTOYAGE_PROFOND, REPASSAGE, DESINFECTION
    }

    public enum StatutTache {
        PLANIFIEE, EN_COURS, TERMINEE, ANNULEE
    }
}
