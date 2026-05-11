package com.hireme.service;

import com.hireme.core.specs.ApplicationSpecification;
import com.hireme.core.utils.PageableUtils;
import com.hireme.dto.CandidateApplicationResponse;
import com.hireme.dto.PaginatedResponse;
import com.hireme.dto.RecruiterApplicationResponse;
import com.hireme.entity.ApplicationEntity;
import com.hireme.entity.ApplicationStatus;
import com.hireme.entity.JobEntity;
import com.hireme.entity.UserEntity;
import com.hireme.exception.jobs.JobNotFoundException;
import com.hireme.mapper.ApplicationMapper;
import com.hireme.mapper.PaginatedResponseMapper;
import com.hireme.repository.ApplicationRepository;
import com.hireme.repository.JobRepository;
import com.hireme.repository.UserRepository;
import com.hireme.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.core.JacksonException;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ApplicationService {

  private final ApplicationRepository applicationRepository;
  private final JobRepository jobRepository;
  private final ProfileService profileService;
  private final UserRepository userRepository;
  private final ApplicationMapper applicationMapper;
  private final ObjectMapper objectMapper;
  private final PaginatedResponseMapper paginatedResponseMapper;

  // ---------------- RECRUITER ----------------

  public PaginatedResponse<RecruiterApplicationResponse> getApplicationsForJob(
    UUID jobId,
    String status,
    String sort,
    int page,
    int size
  ) {

    JobEntity job = jobRepository.findById(jobId)
      .orElseThrow(() -> new RuntimeException("Job not Found"));

    UUID recruiterId = SecurityUtils.getCurrentUserId();

    if (!job.getRecruiter().getId().equals(recruiterId)) {
      throw new RuntimeException("Access denied!!");
    }
    Pageable pageable = PageableUtils.build(page, size, sort);

    Specification<ApplicationEntity> spec = Specification.where(ApplicationSpecification.hasJobId(jobId));

    if (status != null) {
      ApplicationStatus enumStatus;
      try {
        enumStatus = ApplicationStatus.valueOf(status.toUpperCase());
      } catch (Exception e) {
        throw new RuntimeException("Invalid status");
      }

      spec = spec.and(ApplicationSpecification.hasStatus(enumStatus));
    }

    Page<ApplicationEntity> result =
      applicationRepository.findAll(spec, pageable);

    Page<RecruiterApplicationResponse> mapped =
      result.map(applicationMapper::toRecruiterResponse);

    return paginatedResponseMapper.mapToPaginatedResponse(mapped);
  }

  // ---------------- CANDIDATE ----------------

  public PaginatedResponse<CandidateApplicationResponse> getApplicationsForCandidate(
    String status,
    String sort,
    int page,
    int size
  ) {

    UUID candidateId = SecurityUtils.getCurrentUserId();

    Pageable pageable = PageableUtils.build(page, size, sort);

    Specification<ApplicationEntity> spec = Specification.where(ApplicationSpecification.hasCandidateId(candidateId));

    if (status != null) {
      ApplicationStatus enumStatus;
      try {
        enumStatus = ApplicationStatus.valueOf(status.toUpperCase());
      } catch (Exception e) {
        throw new RuntimeException("Invalid status");
      }

      spec = spec.and(ApplicationSpecification.hasStatus(enumStatus));
    }

    Page<ApplicationEntity> result =
      applicationRepository.findAll(
        spec,
        pageable
      );
    log.info("result - {}",result);
    Page<CandidateApplicationResponse> mapped =
      result.map(app -> {
        try {
          return applicationMapper.toCandidateResponse(app);
        } catch (Exception e) {
          log.info("BROKEN APP ID: {}", app.getId());
          e.printStackTrace();
          throw e;
        }
      });
    log.info("No borken id");

    return paginatedResponseMapper.mapToPaginatedResponse(mapped);
  }

  // ---------------- SINGLE ----------------

  public RecruiterApplicationResponse getApplicationsById(UUID applicationId) {
    return applicationMapper.toRecruiterResponse(
      applicationRepository.findById(applicationId)
        .orElseThrow(() -> new RuntimeException("Application Not Found!"))
    );
  }

  // ---------------- APPLY ----------------

  public void applyToJob(UUID jobId) {

    JobEntity job = jobRepository.findById(jobId)
      .orElseThrow(JobNotFoundException::new);

    UUID candidateId = SecurityUtils.getCurrentUserId();

    UserEntity candidate = userRepository.findById(candidateId)
      .orElseThrow(() -> new RuntimeException("User Not Found"));

    if (applicationRepository.existsByJobIdAndCandidateId(jobId, candidateId)) {
      throw new RuntimeException("duplicate Application");
    }

    String snapshot;
    try {
      snapshot = objectMapper.writeValueAsString(
        profileService.getProfile()
      );
    } catch (JacksonException e) {
      throw new RuntimeException(e);
    }

    ApplicationEntity application = ApplicationEntity.builder()
      .job(job)
      .candidate(candidate)
      .status(ApplicationStatus.APPLIED)
      .appliedAt(Instant.now())
      .candidateProfileSnapshot(snapshot)
      .build();

    applicationRepository.save(application);
  }

  // ---------------- STATUS ----------------

  public void updateApplicationStatus(UUID applicationId, String status) {

    ApplicationEntity application = applicationRepository.findById(applicationId)
      .orElseThrow(() -> new RuntimeException("Appliction Not Found!"));

    UUID recruiterId = SecurityUtils.getCurrentUserId();

    if (!application.getJob().getRecruiter().getId().equals(recruiterId)) {
      throw new RuntimeException("Unauthorized Access!");
    }

    application.setStatus(ApplicationStatus.valueOf(status));
    applicationRepository.save(application);
  }
}
