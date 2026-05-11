package com.hireme.mapper;

import com.hireme.dto.CandidateApplicationResponse;
import com.hireme.dto.ProfileResponse;
import com.hireme.dto.RecruiterApplicationResponse;
import com.hireme.entity.ApplicationEntity;
import com.hireme.entity.JobEntity;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;
import com.fasterxml.jackson.core.JacksonException;
import com.fasterxml.jackson.databind.ObjectMapper;

@Component
@AllArgsConstructor
public class ApplicationMapper {

  private final ObjectMapper objectMapper;



  public RecruiterApplicationResponse toRecruiterResponse(ApplicationEntity application) {

    try {

      ProfileResponse profileResponse =
        objectMapper.readValue(
          application.getCandidateProfileSnapshot(),
          ProfileResponse.class
        );

      return new RecruiterApplicationResponse(
        application.getId(),
        application.getJob().getId(),
        application.getCandidate().getId(),
        application.getStatus(),
        application.getAppliedAt(),
        profileResponse
      );

    } catch (JacksonException e) {
      throw new RuntimeException("Failed to parse profile snapshot", e);
    }
  }

  public CandidateApplicationResponse toCandidateResponse(ApplicationEntity application){
    JobEntity job = application.getJob();
    return new CandidateApplicationResponse(
      application.getId(),
      job.getId(),
      job.getTitle(),
      job.getCompany(),
      application.getAppliedAt(),
      application.getStatus());
  }
}
