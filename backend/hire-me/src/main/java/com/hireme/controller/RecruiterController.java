package com.hireme.controller;

import com.hireme.dto.*;
import com.hireme.service.ApplicationService;
import com.hireme.service.JobService;
import com.hireme.service.ProfileService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("api/recruiter")
@PreAuthorize("hasRole('RECRUITER')")
@AllArgsConstructor
public class RecruiterController {
  private final JobService jobService;
  private final ApplicationService applicationService;
  private final ProfileService profileService;


  @GetMapping("/jobs")
  public ResponseEntity<PaginatedResponse<JobResponse>> getRecruiterJobs(
    @RequestParam(defaultValue = "0") int page,
    @RequestParam(defaultValue = "10") int size,
    @RequestParam(required = false) String sort,
    @RequestParam(required = false) String title,
    @RequestParam(required = false) String location,
    @RequestParam(required = false) String company
  ) {
    return ResponseEntity.ok(
      jobService.getRecruiterJobs(page, size, sort, title, location, company)
    );
  }

  @GetMapping("/jobs/{id}")
  public ResponseEntity<JobResponse> getRecruiterJobById(@PathVariable UUID id) {
    log.info("in Get mapping id");
    return ResponseEntity.ok(jobService.getJobById(id));
  }

  @PostMapping("/jobs")
  public ResponseEntity<JobResponse> createJob(@Valid @RequestBody JobRequest request) {
//    System.out.println("Inside controller");
    return ResponseEntity.ok(jobService.createJob(request));
  }

  @PutMapping("/jobs/{id}")
  public ResponseEntity<JobResponse> updateJob(@PathVariable UUID id, @Valid @RequestBody JobRequest request) {
    return ResponseEntity.ok(jobService.updateJob(id, request));
  }

  @DeleteMapping("/jobs/{id}")
  public ResponseEntity<Void> deleteJob(@PathVariable UUID id) {
    jobService.deleteJob(id);
    return ResponseEntity.noContent().build();
  }

  @GetMapping("/jobs/{id}/applications")
  public ResponseEntity<PaginatedResponse<RecruiterApplicationResponse>> getApplicationsByJob(
    @PathVariable("id") UUID jobId,
    @RequestParam(defaultValue = "0") int page,
    @RequestParam(defaultValue = "10") int size,
    @RequestParam(defaultValue = "appliedAt,desc") String sort,
    @RequestParam(required = false) String status

  ) {
    log.info("inside controller with job {}", jobId);
    return ResponseEntity.ok(applicationService.getApplicationsForJob(jobId, status, sort, page, size));
  }

  @PatchMapping("/applications/{id}/status")
  public void updateApplicationStatus(@PathVariable("id") UUID id, @Valid @RequestBody UpdateApplicationStatusRequest request){
    applicationService.updateApplicationStatus(id, request.status());
  }

  @GetMapping("/applications/{id}")
  public ResponseEntity<RecruiterApplicationResponse> getApplicationsById(@PathVariable("id") UUID applicationId){
    return ResponseEntity.ok(applicationService.getApplicationsById(applicationId));
  }

  @GetMapping("/resume/{candidateId}")
  public ResponseEntity<Map<String, String>> getCandidateResume(
    @PathVariable UUID candidateId
  ) {
    String url = profileService.getCandidateResumeUrl(candidateId);
    return ResponseEntity.ok(Map.of("url", url));
  }
}
//    String userId = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
//    return "Recruiter dashboard accessed by" + userId;
//  }

