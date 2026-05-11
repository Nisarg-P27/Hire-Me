package com.hireme.dto;

import com.hireme.dto.profile_submodels.Education;
import com.hireme.dto.profile_submodels.Experience;
import com.hireme.dto.profile_submodels.ResumeMeta;

import java.util.List;

public record CandidateProfileSnapshot(
  String phone,
  List<String> skills,
  List<Experience> experiences,
  List<Education> educations,
  ResumeMeta resume
) {
}
