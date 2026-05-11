package com.hireme.controller;

import com.hireme.dto.ProfileResponse;
import com.hireme.dto.UpdateProfileRequest;
import com.hireme.service.ProfileService;
import com.hireme.service.AuthService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/candidate")
@PreAuthorize("hasRole('CANDIDATE')")
public class ProfileController {

  private final ProfileService profileService;
  private final AuthService authService;

  public ProfileController(
    ProfileService profileService,
    AuthService authService
  ) {
    this.profileService = profileService;
    this.authService = authService;
  }

  @GetMapping("/profile")
  public ResponseEntity<ProfileResponse> getProfile() {
    return ResponseEntity.ok(profileService.getProfile());
  }


  @PutMapping(path = "/profile", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public void updateProfile(
    @RequestPart("data") UpdateProfileRequest request,
    @RequestPart(value = "file", required = false) MultipartFile file
  ) {

    profileService.updateProfile(request, file);

  }
//  @PostMapping("/resume")
//  @PreAuthorize("hasRole('CANDIDATE')")
//  public ResponseEntity<Void> uploadResume(
//    @RequestParam("file") MultipartFile file
//  ) {
//    profileService.(file);
//    return ResponseEntity.ok().build();
//  }

  @GetMapping("/resume/url")
  public ResponseEntity<Map<String, String>> getResumeUrl() {
    String url = profileService.getResumeUrl();
    return ResponseEntity.ok(Map.of("url", url));
  }

}
