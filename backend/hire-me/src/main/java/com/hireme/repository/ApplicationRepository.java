package com.hireme.repository;

import com.hireme.entity.ApplicationEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import java.util.UUID;

public interface ApplicationRepository extends JpaRepository<ApplicationEntity, UUID>, JpaSpecificationExecutor<ApplicationEntity> {

  Page<ApplicationEntity> findByJobId(UUID jobId, Pageable pageable);

  Page<ApplicationEntity> findByCandidateId(UUID candidateId, Pageable pageable) ;


  @Query("""
    SELECT a
    FROM ApplicationEntity a
    JOIN FETCH a.job
    WHERE a.candidate.id = :candidateId
    ORDER BY a.appliedAt DESC
""")
  Page<ApplicationEntity> findByCandidateIdOrderByCreatedAtDesc(UUID candidateId, Pageable pageable);

  Optional<ApplicationEntity> findById(UUID Id);

  boolean existsByJobIdAndCandidateId(UUID jobId, UUID candidateId);

}
