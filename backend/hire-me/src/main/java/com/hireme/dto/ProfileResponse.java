package com.hireme.dto;

import com.hireme.dto.profile_submodels.Education;
import com.hireme.dto.profile_submodels.Experience;
import com.hireme.dto.profile_submodels.ResumeMeta;

import java.util.List;
import java.util.UUID;


public record ProfileResponse(

  UUID candidateId,
  String email,
  String name,

  String phone,

  ResumeMeta resumeMeta,
  List<Experience> experiences,
  List<Education> educations,

  List<String> skills,
  List<String> hobbies

) {
}
