package com.hireme.dto;

import com.hireme.entity.ApplicationStatus;

import java.time.Instant;
import java.util.UUID;

public record RecruiterApplicationResponse(
  UUID id,
  UUID jobId,
  UUID candidateId,
  ApplicationStatus status,
  Instant appliedAt,
  ProfileResponse candidateProfileSnapshot
) {}
