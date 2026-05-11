CREATE TABLE candidate_profiles (

    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    phone VARCHAR,

    resume JSONB,

    experiences JSONB NOT NULL DEFAULT '[]',
    educations JSONB NOT NULL DEFAULT '[]',

    skills JSONB NOT NULL DEFAULT '[]',
    hobbies JSONB NOT NULL DEFAULT '[]',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_candidate_profiles_user_id ON candidate_profiles(user_id);
