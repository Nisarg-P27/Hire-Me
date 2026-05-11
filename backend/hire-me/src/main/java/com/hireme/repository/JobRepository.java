package com.hireme.repository;

import com.hireme.entity.JobEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;
import java.util.UUID;

public interface JobRepository
  extends JpaRepository<JobEntity, UUID>, JpaSpecificationExecutor<JobEntity> {
  Page<JobEntity> findByRecruiterId(UUID recruiterId, Pageable pageable);
  Optional<JobEntity> findById(UUID Id);

  boolean existsById(UUID Id);

  Page<JobEntity> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
