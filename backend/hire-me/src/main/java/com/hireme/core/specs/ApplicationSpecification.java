package com.hireme.core.specs;

import com.hireme.entity.ApplicationEntity;
import com.hireme.entity.ApplicationStatus;
import org.springframework.data.jpa.domain.Specification;

import java.util.UUID;

public class ApplicationSpecification {

  public static Specification<ApplicationEntity> hasCandidateId(UUID candidateId){
    return ((root, query, cb) ->
      cb.equal(root.get("candidate").get("id"), candidateId));
  }

  public static Specification<ApplicationEntity> hasJobId(UUID jobId) {
    return (root, query, cb) ->
      cb.equal(root.get("job").get("id"), jobId);
  }

  public static Specification<ApplicationEntity> hasStatus(ApplicationStatus status) {
    return (root, query, cb) ->
      cb.equal(root.get("status"), status);
  }
}
