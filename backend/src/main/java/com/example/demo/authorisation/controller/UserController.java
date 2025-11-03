package com.example.demo.authorisation.controller;

import com.example.demo.authorisation.model.User;
import com.example.demo.authorisation.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        try {
            System.out.println("🎯 Registering user: " + user.getEmail());
            
            // Проверяем, существует ли пользователь с таким email
            if (userRepository.findByEmail(user.getEmail()).isPresent()) {
                return ResponseEntity.badRequest().body(createErrorResponse("Email already exists"));
            }

            // Проверяем, существует ли пользователь с таким телефоном (если телефон указан)
            if (user.getPhone() != null && !user.getPhone().isEmpty() && 
                userRepository.findByPhone(user.getPhone()).isPresent()) {
                return ResponseEntity.badRequest().body(createErrorResponse("Phone already exists"));
            }

            // Сохраняем пользователя
            User savedUser = userRepository.save(user);
            
            // Создаем ответ без пароля
            Map<String, Object> response = new HashMap<>();
            response.put("id", savedUser.getId());
            response.put("name", savedUser.getName());
            response.put("email", savedUser.getEmail());
            response.put("phone", savedUser.getPhone());
            response.put("role", savedUser.getRole());
            response.put("city", savedUser.getCity());
            response.put("message", "User registered successfully");

            System.out.println("✅ User registered successfully: " + savedUser.getEmail());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.out.println("❌ Registration failed: " + e.getMessage());
            return ResponseEntity.badRequest().body(createErrorResponse("Registration failed: " + e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginRequest) {
        try {
            String email = loginRequest.get("email");
            String password = loginRequest.get("password");

            System.out.println("🎯 Login attempt: " + email);
            
            // Ищем пользователя по email
            Optional<User> userOptional = userRepository.findByEmail(email);
            if (userOptional.isEmpty()) {
                return ResponseEntity.badRequest().body(createErrorResponse("User not found"));
            }

            User user = userOptional.get();

            // Проверяем пароль (в реальном приложении должно быть шифрование)
            if (!user.getPassword().equals(password)) {
                return ResponseEntity.badRequest().body(createErrorResponse("Invalid password"));
            }

            // Создаем ответ без пароля
            Map<String, Object> response = new HashMap<>();
            response.put("id", user.getId());
            response.put("name", user.getName());
            response.put("email", user.getEmail());
            response.put("phone", user.getPhone());
            response.put("role", user.getRole());
            response.put("city", user.getCity());
            response.put("latitude", user.getLatitude());
            response.put("longitude", user.getLongitude());
            response.put("message", "Login successful");

            System.out.println("✅ Login successful: " + user.getEmail());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.out.println("❌ Login failed: " + e.getMessage());
            return ResponseEntity.badRequest().body(createErrorResponse("Login failed: " + e.getMessage()));
        }
    }

    @GetMapping("/check-email")
    public ResponseEntity<?> checkEmail(@RequestParam String email) {
        boolean exists = userRepository.existsByEmail(email);
        Map<String, Boolean> response = new HashMap<>();
        response.put("exists", exists);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/check-phone")
    public ResponseEntity<?> checkPhone(@RequestParam String phone) {
        boolean exists = userRepository.existsByPhone(phone);
        Map<String, Boolean> response = new HashMap<>();
        response.put("exists", exists);
        return ResponseEntity.ok(response);
    }

    private Map<String, String> createErrorResponse(String errorMessage) {
        Map<String, String> response = new HashMap<>();
        response.put("error", errorMessage);
        return response;
    }
}