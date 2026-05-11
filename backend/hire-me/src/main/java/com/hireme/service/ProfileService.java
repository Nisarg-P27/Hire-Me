package com.hireme.service;


import com.hireme.dto.ProfileResponse;
import com.hireme.dto.UpdateProfileRequest;
import com.hireme.dto.profile_submodels.Education;
import com.hireme.dto.profile_submodels.Experience;
import com.hireme.dto.profile_submodels.ResumeMeta;
import com.hireme.entity.ProfileEntity;
import com.hireme.entity.UserEntity;
import com.hireme.repository.ProfileRepository;
import com.hireme.repository.UserRepository;
import com.hireme.security.SecurityUtils;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.fasterxml.jackson.core.JacksonException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@AllArgsConstructor
public class ProfileService {

  private final ProfileRepository profileRepository;
  private final UserRepository userRepository;
  private final ObjectMapper objectMapper;
  private final ResumeStorageService resumeStorageService;

  public void createEmptyProfile(UUID userId) {

    ProfileEntity profile = ProfileEntity.builder()
      .id(UUID.randomUUID())
      .userId(userId)
      .phone(null)
      .resume(null)
      .experiences("[]")
      .educations("[]")
      .skills("[]")
      .hobbies("[]")
      .createdAt(Instant.now())
      .updatedAt(Instant.now())
      .build();

    profileRepository.save(profile);
  }

  public ProfileResponse getProfile() {

    UUID candidateId = SecurityUtils.getCurrentUserId();

    UserEntity user = userRepository.findById(candidateId)
      .orElseThrow(() -> new RuntimeException("User not found"));
    ProfileEntity profile = profileRepository.findByUserId(candidateId)
      .orElseThrow(() -> new RuntimeException("Profile not found"));


    //    log.info("{}",map);
    return map(profile, user);
  }

  public void updateProfile(UpdateProfileRequest request, MultipartFile file) {

    UUID candidateId = SecurityUtils.getCurrentUserId();
    log.info("user - {}", candidateId);
    ProfileEntity profile = profileRepository.findByUserId(candidateId)
      .orElseThrow(() -> new RuntimeException("Profile not found"));
    log.info("profile - {}", profile.getPhone());


    if (request.experiences() == null ||
      request.educations() == null ||
      request.skills() == null ||
      request.hobbies() == null) {
      throw new RuntimeException("Invalid profile payload: missing fields");
    }

    try {

      // --- Resume handling ---
      ResumeMeta existingResume = null;
      if (profile.getResume() != null){
        existingResume = objectMapper.readValue(profile.getResume(), ResumeMeta.class);
      }
      log.info("existing resume - {}", existingResume);
      ResumeMeta resume = existingResume;
      if (file != null && !file.isEmpty()) {
        validate(file);

        String s3key = resumeStorageService.uploadFile(candidateId, file);
        log.info("s3-{}",s3key);
        resume = new ResumeMeta(s3key , Instant.now());
      }
      log.info("new prof - {},{},{},{},{},{}",request.phone(), resume, request.experiences(), request.educations(), request.skills(), request.hobbies());
      // --- Profile fields ---
      log.info("before phone");
      profile.setPhone(request.phone());

      log.info("before resume");
      profile.setResume(
        resume != null
          ? objectMapper.writeValueAsString(resume)
          : null
      );

      log.info("before experiences");
      profile.setExperiences(
        objectMapper.writeValueAsString(request.experiences())
      );

      log.info("before educations");
      profile.setEducations(
        objectMapper.writeValueAsString(request.educations())
      );

      log.info("before skills");
      profile.setSkills(
        objectMapper.writeValueAsString(request.skills())
      );

      log.info("before hobbies");
      profile.setHobbies(
        objectMapper.writeValueAsString(request.hobbies())
      );

      log.info("before updatedAt");
      profile.setUpdatedAt(Instant.now());

      log.info("before save");
      profileRepository.save(profile);

      log.info("after save");

      profile.setUpdatedAt(Instant.now());
      log.info("new profile - {}", profile.getResume());
    } catch (Exception e) {
      e.printStackTrace();
      throw new RuntimeException("Failed to serialize profile data", e);
    }

    profileRepository.save(profile);
  }

  public String getResumeUrl(){
    UUID userId = SecurityUtils.getCurrentUserId();

    ProfileEntity profile = profileRepository.findByUserId(userId)
      .orElseThrow(() -> new RuntimeException("Profile not found"));

    ResumeMeta resume = parseResume(profile.getResume());

    if (resume == null || resume.s3Key() == null) {
      throw new RuntimeException("Resume not found");
    }

    return resumeStorageService.generatePresignedUrl(resume.s3Key());
  }
  public String getCandidateResumeUrl(UUID candidateId) {

    ProfileEntity profile = profileRepository.findByUserId(candidateId)
      .orElseThrow(() -> new RuntimeException("Profile not found"));

    ResumeMeta resume = parseResume(profile.getResume());

    if (resume == null || resume.s3Key() == null) {
      throw new RuntimeException("Resume not found");
    }

    return resumeStorageService.generatePresignedUrl(resume.s3Key());
  }


  private ProfileResponse map(ProfileEntity profile, UserEntity user) {


    try {

      String phone = null;
      if(profile.getPhone() != null) phone = objectMapper.readValue(profile.getPhone(), String.class);

      ResumeMeta resumeMeta = null;
      if(profile.getResume() != null) resumeMeta = objectMapper.readValue(profile.getResume(), ResumeMeta.class);


      List<Experience> experiences = objectMapper.readValue(
        profile.getExperiences(),
        new TypeReference<List<Experience>>() {}
      );

      List<Education> educations = objectMapper.readValue(
        profile.getEducations(),
        new TypeReference<List<Education>>() {}
      );

      List<String> skills = objectMapper.readValue(
        profile.getSkills(),
        new TypeReference<List<String>>() {}
      );

      List<String> hobbies = objectMapper.readValue(
        profile.getHobbies(),
        new TypeReference<List<String>>() {}
      );

      return new ProfileResponse(
        user.getId(),
        user.getEmail(),
        user.getName(),
        phone,
        resumeMeta,
        experiences,
        educations,
        skills,
        hobbies
      );

    } catch (Exception e) {
      throw new RuntimeException("Profile mapping failed", e);
    }
  }



// -------------------------
// Resume Helpers
// -------------------------

  private void validate(MultipartFile file) {

    long MAX_SIZE = 20 * 1024 * 1024;
    if (file == null || file.isEmpty()) {
      throw new RuntimeException("File is required");
    }

    if (file.getSize() > MAX_SIZE) {
      throw new RuntimeException("File size exceeds 20MB");
    }

    String contentType = file.getContentType();
    if (contentType == null || !contentType.equalsIgnoreCase("application/pdf")) {
      throw new RuntimeException("Only PDF files are allowed");
    }
  }



  private ResumeMeta parseResume(String json) {
    if (json == null) return null;

    try {
      return objectMapper.readValue(json, ResumeMeta.class);
    } catch (Exception e) {
      log.error("Invalid resume JSON", e);
      return null;
    }
  }

  private String toJson(ResumeMeta resumeMeta) {
    try {
      return objectMapper.writeValueAsString(resumeMeta);
    } catch (Exception e) {
      throw new RuntimeException("Failed to serialize resume", e);
    }
  }
}
