package com.authrbac;

import com.authrbac.entity.User;
import com.authrbac.entity.UserRole;
import com.authrbac.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
@RequiredArgsConstructor
public class AuthRbacApplication {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public static void main(String[] args) {
        SpringApplication.run(AuthRbacApplication.class, args);
    }

    @Bean
    public CommandLineRunner createDefaultAdmin() {
        return args -> {
            if (userRepository.findByRole(UserRole.ROLE_ADMIN).isEmpty()) {

                User admin = new User();
                admin.setName("Admin");
                admin.setEmail("admin@example.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole(UserRole.ROLE_ADMIN);
                admin.setIsActive(true);

                userRepository.save(admin);
            }
        };
    }
}