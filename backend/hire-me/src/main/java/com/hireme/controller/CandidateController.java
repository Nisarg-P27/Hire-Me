package com.hireme.controller;

import com.hireme.dto.CandidateApplicationResponse;
import com.hireme.dto.PaginatedResponse;
import com.hireme.service.ApplicationService;
import lombok.AllArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequestMapping("api/candidate")
@PreAuthorize("hasRole('CANDIDATE')")
@AllArgsConstructor
public class CandidateController {
  private final ApplicationService applicationService;

  @GetMapping("/applications")
  public ResponseEntity<PaginatedResponse<CandidateApplicationResponse>> getApplicationsForCandidate(
    @RequestParam(defaultValue = "0") int page,
    @RequestParam(defaultValue = "10") int size,
    @RequestParam(defaultValue = "appliedAt,desc") String sort,
    @RequestParam(required = false) String status
  ){
    return ResponseEntity.ok(applicationService.getApplicationsForCandidate(status, sort, page, size));
  }


}
