package com.example.demo.authorisation.controller;

import com.example.demo.authorisation.model.User;
import com.example.demo.authorisation.dto.UserProfileDTO;
import com.example.demo.authorisation.service.UserProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class UserProfileController {
    
    @Autowired
    private UserProfileService userProfileService;
    
    @GetMapping("/{userId}")
    public ResponseEntity<?> getUserProfile(@PathVariable Long userId) {
        try {
            System.out.println("🎯 GET /api/user/" + userId + " - Getting user profile");
            User user = userProfileService.getUserProfile(userId);
            
            // Преобразуем в структуру, ожидаемую фронтендом
            Map<String, Object> response = new HashMap<>();
            response.put("id", user.getId());
            response.put("firstName", user.getName()); // name -> firstName для фронтенда
            response.put("email", user.getEmail());
            response.put("phone", user.getPhone() != null ? user.getPhone() : "");
            response.put("city", user.getCity() != null ? user.getCity() : "");
            response.put("role", user.getRole());
            response.put("latitude", user.getLatitude());
            response.put("longitude", user.getLongitude());
            
            System.out.println("✅ User profile loaded: " + user.getName());
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            System.out.println("❌ Error getting user profile: " + e.getMessage());
            return createErrorResponse(e.getMessage());
        }
    }
    
    @PutMapping("/{userId}")
    public ResponseEntity<?> updateUserProfile(@PathVariable Long userId, @RequestBody UserProfileDTO profileDTO) {
        try {
            System.out.println("🎯 PUT /api/user/" + userId + " - Updating user profile: " + profileDTO);
            
            User updatedUser = userProfileService.updateUserProfile(userId, profileDTO);
            
            // Возвращаем данные в формате для фронтенда
            Map<String, Object> response = new HashMap<>();
            response.put("id", updatedUser.getId());
            response.put("firstName", updatedUser.getName());
            response.put("email", updatedUser.getEmail());
            response.put("phone", updatedUser.getPhone());
            response.put("city", updatedUser.getCity());
            response.put("role", updatedUser.getRole());
            response.put("latitude", updatedUser.getLatitude());
            response.put("longitude", updatedUser.getLongitude());
            response.put("message", "Profile updated successfully");
            
            System.out.println("✅ User profile updated: " + updatedUser.getName());
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            System.out.println("❌ Error updating user profile: " + e.getMessage());
            return createErrorResponse(e.getMessage());
        }
    }
    
    // Добавление/обновление локации
    @PostMapping("/{userId}/location")
    public ResponseEntity<?> addOrUpdateLocation(
            @PathVariable Long userId,
            @RequestParam Double latitude,
            @RequestParam Double longitude) {
        try {
            System.out.println("🎯 POST /api/user/" + userId + "/location - Updating location");
            
            User updatedUser = userProfileService.addUserLocation(userId, latitude, longitude);
            
            Map<String, Object> response = new HashMap<>();
            response.put("id", updatedUser.getId());
            response.put("firstName", updatedUser.getName());
            response.put("latitude", updatedUser.getLatitude());
            response.put("longitude", updatedUser.getLongitude());
            response.put("message", "Location updated successfully");
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return createErrorResponse(e.getMessage());
        }
    }
    
    // Удаление локации
    @DeleteMapping("/{userId}/location")
    public ResponseEntity<?> removeLocation(@PathVariable Long userId) {
        try {
            System.out.println("🎯 DELETE /api/user/" + userId + "/location - Removing location");
            
            User updatedUser = userProfileService.removeUserLocation(userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("id", updatedUser.getId());
            response.put("firstName", updatedUser.getName());
            response.put("latitude", updatedUser.getLatitude());
            response.put("longitude", updatedUser.getLongitude());
            response.put("message", "Location removed successfully");
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return createErrorResponse(e.getMessage());
        }
    }
    
    // Проверка наличия локации
    @GetMapping("/{userId}/has-location")
    public ResponseEntity<?> hasLocation(@PathVariable Long userId) {
        try {
            boolean hasLocation = userProfileService.hasLocation(userId);
            Map<String, Boolean> response = new HashMap<>();
            response.put("hasLocation", hasLocation);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return createErrorResponse(e.getMessage());
        }
    }
    
    // Вспомогательный метод для создания ответа с ошибкой
    private ResponseEntity<Map<String, String>> createErrorResponse(String errorMessage) {
        Map<String, String> response = new HashMap<>();
        response.put("error", errorMessage);
        return ResponseEntity.badRequest().body(response);
    }
}