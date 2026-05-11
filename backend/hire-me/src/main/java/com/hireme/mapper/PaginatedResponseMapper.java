package com.hireme.mapper;

import com.hireme.dto.PaginatedResponse;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;

@Component
public class PaginatedResponseMapper {

  public <T> PaginatedResponse<T> mapToPaginatedResponse(Page<T> responsePage){
    return new PaginatedResponse<>(
      responsePage.getContent(),
      responsePage.getNumber(),
      responsePage.getSize(),
      responsePage.getTotalElements(),
      responsePage.getTotalPages()
    );
  }
}
