import { Experience, Education } from "./candidate_profile";

export interface UpdateCandidateProfileRequest {
  phone: string;
  experiences: Experience[];
  educations: Education[];
  skills: string[];
  hobbies: string[];
}