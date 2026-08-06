package apiprojet.apigestiondeconge.config;

import apiprojet.apigestiondeconge.entity.Departement;
import apiprojet.apigestiondeconge.entity.Employe;
import apiprojet.apigestiondeconge.entity.Role;
import apiprojet.apigestiondeconge.entity.Utilisateur;
import apiprojet.apigestiondeconge.repository.DepartementRepository;
import apiprojet.apigestiondeconge.repository.EmployeRepository;
import apiprojet.apigestiondeconge.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UtilisateurRepository utilisateurRepository;
    private final DepartementRepository departementRepository;
    private final EmployeRepository employeRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Crée l'administrateur par défaut au démarrage s'il n'existe pas
        if (utilisateurRepository.findByEmail("admin@test.com").isEmpty()) {
            Utilisateur admin = Utilisateur.builder()
                    .nom("System")
                    .prenom("Admin")
                    .email("admin@test.com")
                    .motDePasse(passwordEncoder.encode("Admin1234"))
                    .telephone("770000000")
                    .role(Role.ADMIN)
                    .actif(true)
                    .build();

            utilisateurRepository.save(admin);
            System.out.println("  Compte Administrateur initial créé avec succès ! (email: admin@test.com)");
        }

        // Crée l'employé et la fiche employé associée par défaut
        if (utilisateurRepository.findByEmail("employe@test.com").isEmpty()) {
            Departement dept = departementRepository.findAll().stream().findFirst()
                    .orElseGet(() -> departementRepository.save(Departement.builder()
                            .nom("Informatique")
                            .description("Département IT & Développement")
                            .build()));

            Utilisateur employeUser = Utilisateur.builder()
                    .nom("Diop")
                    .prenom("Mamadou")
                    .email("employe@test.com")
                    .motDePasse(passwordEncoder.encode("Employe1234"))
                    .telephone("771112233")
                    .role(Role.EMPLOYE)
                    .actif(true)
                    .build();

            Utilisateur savedUser = utilisateurRepository.save(employeUser);

            Employe employeEntity = Employe.builder()
                    .utilisateur(savedUser)
                    .departement(dept)
                    .poste("Développeur")
                    .sexe("M")
                    .dateNaissance(LocalDate.of(1995, 5, 15))
                    .dateEmbauche(LocalDate.of(2023, 1, 10))
                    .build();

            employeRepository.save(employeEntity);
            System.out.println("  Compte et fiche Employé initials créés avec succès ! (email: employe@test.com)");
        }
    }
}