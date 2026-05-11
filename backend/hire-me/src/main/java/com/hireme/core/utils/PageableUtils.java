package com.hireme.core.utils;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

public class PageableUtils {
  public static Pageable build(int page, int size, String sort) {
    String[] parts = sort.split(",");
    String field = parts[0];
    String direction = parts.length > 1 ? parts[1] : "desc";

    Sort.Direction dir = direction.equalsIgnoreCase("asc")
      ? Sort.Direction.ASC
      : Sort.Direction.DESC;

    return PageRequest.of(page, size, Sort.by(dir, field));
  }
}
