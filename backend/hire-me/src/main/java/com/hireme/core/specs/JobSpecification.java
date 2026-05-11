package com.hireme.core.specs;

import com.hireme.entity.JobEntity;
import org.springframework.data.jpa.domain.Specification;

import java.util.UUID;

public class JobSpecification {

  public static Specification<JobEntity> hasRecruiterId(UUID recruiterId) {
    if (recruiterId == null) {
      return null;
    }

    return (root, query, cb) ->
      cb.equal(root.get("recruiter").get("id"), recruiterId);
  }

  public static Specification<JobEntity> hasTitle(String title) {
    if (title == null || title.isBlank()) {
      return null;
    }

    String value = title.toLowerCase();
    return (root, query, cb) ->
      cb.like(cb.lower(root.get("title")), "%" + value + "%");
  }

  public static Specification<JobEntity> hasLocation(String location) {
    if (location == null || location.isBlank()) {
      return null;
    }

    return (root, query, cb) ->
      cb.equal(root.get("location"), location);
  }

  public static Specification<JobEntity> hasCompany(String company) {
    if (company == null || company.isBlank()) {
      return null;
    }

    String value = company.toLowerCase();
    return (root, query, cb) ->
      cb.like(cb.lower(root.get("company")), "%" + value + "%");
  }

  public static <T> Specification<T> empty() {
    return (root, query, cb) -> cb.conjunction();
  }
}

