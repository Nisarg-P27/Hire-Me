CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    candidate_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    status VARCHAR NOT NULL,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    candidate_profile_snapshot JSONB NOT NULL
);

CREATE INDEX idx_applications_job_id
ON applications(job_id);

CREATE INDEX idx_applications_candidate_id
ON applications(candidate_id);
