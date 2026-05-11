package com.hireme.service;

import com.hireme.dto.JobRequest;
import com.hireme.dto.JobResponse;
import com.hireme.dto.PaginatedResponse;
import com.hireme.core.specs.JobSpecification;
import com.hireme.core.utils.PageableUtils;
import com.hireme.entity.JobEntity;
import com.hireme.entity.UserEntity;
import com.hireme.mapper.PaginatedResponseMapper;
import com.hireme.repository.JobRepository;
import com.hireme.repository.UserRepository;
import com.hireme.security.SecurityUtils;
import lombok.AllArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Slf4j
@Service
@AllArgsConstructor
@Transactional
public class JobService {

  private final JobRepository jobRepository;
  private final UserRepository userRepository;
  private final PaginatedResponseMapper paginatedResponseMapper;


  // ---------------- CREATE ----------------

  public JobResponse createJob(JobRequest request) {

    UUID recruiterId = SecurityUtils.getCurrentUserId();

    UserEntity currentUser = userRepository.findById(recruiterId)
      .orElseThrow(() -> new EntityNotFoundException("User Not Found!"));

    JobEntity job = JobEntity.builder()
      .title(request.title())
      .description(request.description())
      .location(request.location())
      .company(request.company())
      .createdAt(Instant.now())
      .recruiter(currentUser)
      .build();

    return mapToResponse(jobRepository.save(job));
  }

  // ---------------- PAGINATED ----------------

  public PaginatedResponse<JobResponse> getRecruiterJobs(
    int page,
    int size,
    String sort,
    String title,
    String location,
    String company
  ) {

    UUID recruiterId = SecurityUtils.getCurrentUserId();

    String resolvedSort =
      (sort == null || sort.isBlank()) ? "createdAt,desc" : sort;

    Specification<JobEntity> spec =
      Specification.where(JobSpecification.hasRecruiterId(recruiterId));

    if (title != null && !title.isBlank()) {
      spec = spec.and(JobSpecification.hasTitle(title));
    }

    if (location != null && !location.isBlank()) {
      spec = spec.and(JobSpecification.hasLocation(location));
    }

    if (company != null && !company.isBlank()) {
      spec = spec.and(JobSpecification.hasCompany(company));
    }

    var pageable = PageableUtils.build(page, size, resolvedSort);
    Page<JobEntity> pageResult = jobRepository.findAll(spec, pageable);

    Page<JobResponse> mapped = pageResult.map(this::mapToResponse);
    return paginatedResponseMapper.mapToPaginatedResponse(mapped);
  }

  public PaginatedResponse<JobResponse> getAllJobs(
    int page,
    int size,
    String sort,
    String title,
    String location,
    String company
  ) {

    String resolvedSort =
      (sort == null || sort.isBlank()) ? "createdAt,desc" : sort;

    Specification<JobEntity> spec = JobSpecification.empty();
    if (title != null && !title.isBlank()) {
      spec = spec.and(JobSpecification.hasTitle(title));
    }

    if (location != null && !location.isBlank()) {
      spec = spec.and(JobSpecification.hasLocation(location));
    }

    if (company != null && !company.isBlank()) {
      spec = spec.and(JobSpecification.hasCompany(company));
    }
    var pageable = PageableUtils.build(page, size, resolvedSort);
    Page<JobEntity> pageResult = jobRepository.findAll(spec, pageable);

    Page<JobResponse> mapped = pageResult.map(this::mapToResponse);
    return paginatedResponseMapper.mapToPaginatedResponse(mapped);
  }

  // ---------------- SINGLE ----------------

  public JobResponse getJobById(UUID jobId) {
    return mapToResponse(
      jobRepository.findById(jobId)
        .orElseThrow(() -> new RuntimeException("Job not Found"))
    );
  }

  // ---------------- UPDATE ----------------

  public JobResponse updateJob(UUID jobId, JobRequest request) {

    UUID recruiterId = SecurityUtils.getCurrentUserId();

    JobEntity job = jobRepository.findById(jobId)
      .orElseThrow(() -> new EntityNotFoundException("Job not found"));

    validateOwnership(job, recruiterId);

    job.setTitle(request.title());
    job.setDescription(request.description());
    job.setLocation(request.location());
    job.setCompany(request.company());

    return mapToResponse(job);
  }

  // ---------------- DELETE ----------------

  public void deleteJob(UUID jobId) {

    UUID recruiterId = SecurityUtils.getCurrentUserId();

    JobEntity job = jobRepository.findById(jobId)
      .orElseThrow(() -> new EntityNotFoundException("Job not found"));

    validateOwnership(job, recruiterId);

    jobRepository.delete(job);
  }

  // ---------------- HELPERS ----------------

  private void validateOwnership(JobEntity job, UUID recruiterId) {
    if (!job.getRecruiter().getId().equals(recruiterId)) {
      throw new AccessDeniedException("You do not own this job");
    }
  }

  private JobResponse mapToResponse(JobEntity job) {
    return new JobResponse(
      job.getId(),
      job.getTitle(),
      job.getDescription(),
      job.getLocation(),
      job.getCompany(),
      job.getCreatedAt()
    );
  }
}
