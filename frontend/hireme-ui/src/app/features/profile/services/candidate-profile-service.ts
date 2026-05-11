import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { CandidateProfile } from '../models/candidate_profile';
import { HttpClient } from '@angular/common/http';
import { UpdateCandidateProfileRequest } from '../models/update-profile-request';

@Injectable({
  providedIn: 'root',
})
export class CandidateProfileService {
  private readonly STORAGE_KEY = 'hireme_candidate_profiles';
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/';

  private readonly profilesSubject =
    new BehaviorSubject<Record<string, CandidateProfile>>(
      this.loadFromSession()
    );

  readonly profiles$ = this.profilesSubject.asObservable();

  

  constructor() {}

  getProfile(): Observable<CandidateProfile> {

    return this.http.get<CandidateProfile>(`${this.baseUrl}candidate/profile`);
  }
  getProfileSnapshot(candidateId: string): CandidateProfile {
    const profiles = this.profilesSubject.value;
    console.log('Fetching profile snapshot for candidateId:', candidateId, 'Current profiles:', profiles[candidateId]);
    return profiles[candidateId] ?? null;
  }

  updateProfile(request: FormData): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}candidate/profile`, request);
  }

  // ------------------------------
  // Private Helpers
  // ------------------------------

  private loadFromSession(): Record<string, CandidateProfile> {
    const raw = sessionStorage.getItem(this.STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  }

}
