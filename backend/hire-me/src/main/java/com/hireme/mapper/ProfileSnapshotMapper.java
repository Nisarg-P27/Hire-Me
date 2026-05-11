package com.hireme.mapper;

import com.hireme.dto.CandidateProfileSnapshot;
import com.hireme.dto.ProfileResponse;
import com.hireme.dto.profile_submodels.ResumeMeta;
import org.springframework.stereotype.Component;

@Component
public class ProfileSnapshotMapper {

  public CandidateProfileSnapshot map(ProfileResponse profile) {

    return new CandidateProfileSnapshot(
      profile.phone(),
      profile.skills(),
      profile.experiences(),
      profile.educations(),
      mapResume(profile.resumeMeta())
    );
  }

  private ResumeMeta mapResume(ResumeMeta resume) {
    if (resume == null) return null;

    return new ResumeMeta(
      resume.s3Key(),
      resume.uploadedAt()
    );
  }
}
