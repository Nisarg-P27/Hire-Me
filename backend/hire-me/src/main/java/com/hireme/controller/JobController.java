package com.hireme.controller;

import com.hireme.dto.JobResponse;
import com.hireme.dto.PaginatedResponse;
import com.hireme.service.ApplicationService;
import com.hireme.service.JobService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

  private final JobService jobService;
  private final ApplicationService applicationService;

  @GetMapping
  public PaginatedResponse<JobResponse> getAllJobs(
    @RequestParam(defaultValue = "0") int page,
    @RequestParam(defaultValue = "10") int size,
    @RequestParam(required = false) String sort,
    @RequestParam(required = false) String title,
    @RequestParam(required = false) String location,
    @RequestParam(required = false) String company
  ) {
    return jobService.getAllJobs(page, size, sort, title, location, company);
  }

  @GetMapping("/{id}")
  public JobResponse getJob(@PathVariable UUID id) {
    return jobService.getJobById(id);
  }

  @PreAuthorize("hasRole('CANDIDATE')")
  @PostMapping("/{id}/apply")
  public ResponseEntity<Void> applyToJob(@PathVariable("id") UUID jobId){
    applicationService.applyToJob(jobId);
    return ResponseEntity.status(HttpStatus.CREATED).build();
  }

}
