package com.hireme.dto.profile_submodels;

import lombok.Getter;
import lombok.Setter;

import java.time.Instant;


public record ResumeMeta(
  String s3Key,
  Instant uploadedAt
) {

}
