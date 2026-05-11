package com.hireme.dto;

import com.hireme.entity.ApplicationStatus;

import java.time.Instant;
import java.util.UUID;

public record CandidateApplicationResponse(
  UUID applicationId,
  UUID jobId,
  String jobTitle,
  String company,
  Instant appliedAt,
  ApplicationStatus status
) {
}
