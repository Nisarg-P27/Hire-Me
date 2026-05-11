package com.hireme.dto.profile_submodels;

public record Education(
  String institution,
  String degree,
  String startDate,
  String endDate
) {
}
