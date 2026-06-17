package org.athlete.service;

import lombok.RequiredArgsConstructor;
import org.athlete.config.JwtService;
import org.athlete.dto.AuthResponse;
import org.athlete.dto.LoginRequest;
import org.athlete.dto.RegisterRequest;
import org.athlete.exception.DuplicateResourceException;
import org.athlete.model.Athlete;
import org.athlete.model.Role;
import org.athlete.model.User;
import org.athlete.repository.AthleteRepository;
import org.athlete.repository.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final AthleteRepository athleteRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already registered: " + request.getEmail());
        }

        Role role = "COACH".equalsIgnoreCase(request.getRole()) ? Role.COACH : Role.ATHLETE;

        // Create athlete profile for ATHLETE role
        Athlete athlete = null;
        if (role == Role.ATHLETE) {
            athlete = Athlete.builder()
                    .name(request.getName())
                    .email(request.getEmail())
                    .sport(request.getSport())
                    .build();
            athlete = athleteRepository.save(athlete);
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .athlete(athlete)
                .build();
        user = userRepository.save(user);

        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .athleteId(athlete != null ? athlete.getId() : null)
                .name(request.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .sport(request.getSport())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow();

        String token = jwtService.generateToken(user);
        Athlete athlete = user.getAthlete();

        return AuthResponse.builder()
                .token(token)
                .athleteId(athlete != null ? athlete.getId() : null)
                .name(athlete != null ? athlete.getName() : user.getEmail())
                .email(user.getEmail())
                .role(user.getRole().name())
                .sport(athlete != null ? athlete.getSport() : null)
                .build();
    }
}
