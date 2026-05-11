package com.hireme.dto;

import com.hireme.dto.profile_submodels.Education;
import com.hireme.dto.profile_submodels.Experience;

import java.util.List;

public record UpdateProfileRequest(
  String phone,

  List<Experience> experiences,
  List<Education> educations,

  List<String> skills,
  List<String> hobbies
) {
}
