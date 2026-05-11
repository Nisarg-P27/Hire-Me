import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface URLResponse {
  url: string;
}

@Injectable({
  providedIn: 'root'
})
export class ResumeService {

  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/';

  uploadResume(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(`${this.baseUrl}candidate/resume`, formData);
  }

  getResumeUrl() {
    return this.http.get<URLResponse>(`${this.baseUrl}candidate/resume/url`);
  }

  getCandidateResumeUrl(userId: string) {
    return this.http.get<URLResponse>(`${this.baseUrl}recruiter/resume/${userId}`);
  }
}