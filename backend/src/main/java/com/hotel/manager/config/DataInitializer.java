package com.hotel.manager.config;

import com.hotel.manager.entity.*;
import com.hotel.manager.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("dev")
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UtilisateurRepository utilisateurRepo;
    private final ChambreRepository chambreRepo;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Creer les utilisateurs de demo si la base est vide
        if (utilisateurRepo.count() == 0) {
            log.info("Initialisation des donnees de demo...");

            utilisateurRepo.save(Utilisateur.builder()
                .nom("Admin Hotel").email("admin@hotel.com")
                .motDePasse(passwordEncoder.encode("admin123")).role(Utilisateur.Role.ADMIN).build());

            utilisateurRepo.save(Utilisateur.builder()
                .nom("Sophie Martin").email("sophie@hotel.com")
                .motDePasse(passwordEncoder.encode("sophie123")).role(Utilisateur.Role.SUPERVISEUR).build());

            utilisateurRepo.save(Utilisateur.builder()
                .nom("Karim Benali").email("karim@hotel.com")
                .motDePasse(passwordEncoder.encode("karim123")).role(Utilisateur.Role.AGENT).build());

            utilisateurRepo.save(Utilisateur.builder()
                .nom("Fatima Zahra").email("fatima@hotel.com")
                .motDePasse(passwordEncoder.encode("fatima123")).role(Utilisateur.Role.AGENT).build());

            log.info("Utilisateurs de demo crees.");
        }

        // Creer les chambres de demo si la base est vide
        if (chambreRepo.count() == 0) {
            String[][] chambres = {
                {"101", "1", "SIMPLE",  "PROPRE"},
                {"102", "1", "DOUBLE",  "SALE"},
                {"103", "1", "SUITE",   "PROPRE"},
                {"201", "2", "SIMPLE",  "EN_COURS"},
                {"202", "2", "DOUBLE",  "PROPRE"},
                {"203", "2", "DELUXE",  "SALE"},
                {"301", "3", "SUITE",   "PROPRE"},
                {"302", "3", "DELUXE",  "PROPRE"},
            };

            for (String[] c : chambres) {
                chambreRepo.save(Chambre.builder()
                    .numero(c[0])
                    .etage(Integer.parseInt(c[1]))
                    .type(Chambre.TypeChambre.valueOf(c[2]))
                    .etat(Chambre.EtatChambre.valueOf(c[3]))
                    .build());
            }

            log.info("Chambres de demo creees.");
        }
    }
}
