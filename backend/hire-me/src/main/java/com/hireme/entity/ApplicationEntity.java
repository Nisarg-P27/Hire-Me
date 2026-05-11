package com.hireme.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApplicationEntity {

  @Id
  @Column(updatable = false, nullable = false)
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "job_id")
  private JobEntity job;

  @ManyToOne
  @JoinColumn(name = "candidate_id")
  private UserEntity candidate;

  @Column(nullable = false)
  @Enumerated(EnumType.STRING)
  private ApplicationStatus status;

  @Column(name = "applied_at", nullable = false)
  private Instant appliedAt;

  @JdbcTypeCode(SqlTypes.JSON)
  @Column(name = "candidate_profile_snapshot", columnDefinition = "jsonb", nullable = false)
  private String candidateProfileSnapshot;

  @PrePersist
  protected void onCreate() {
    if (this.id == null) {
      this.id = UUID.randomUUID();
    }
  }
}
