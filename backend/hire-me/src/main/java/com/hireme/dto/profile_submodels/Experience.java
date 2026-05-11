package com.hireme.dto.profile_submodels;

public record Experience(
  String company,
  String role,
  String startDate,
  String endDate,
  String description
) {
}
