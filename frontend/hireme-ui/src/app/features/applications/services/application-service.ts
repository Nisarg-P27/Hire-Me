import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Application } from '../models/application';
import { CandidateApplicationResponse } from '../models/candidate-application-response';
import { ApplicationStatus } from '../models/application-status';
import { Page } from '../../../shared/models/page';

@Injectable({
  providedIn: 'root',
})
export class ApplicationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  applyToJob(jobId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/jobs/${jobId}/apply`, {});
  }

  getCandidateApplications(params: {
    page: number;
    size: number;
    applicationStatus?: string | null;
    sort?: string;
  }): Observable<Page<CandidateApplicationResponse>> {
    let httpParams = new HttpParams().set('page', params.page).set('size', params.size);

    if (params.applicationStatus) {
      httpParams = httpParams.set('status', params.applicationStatus);
    }

    if (params.sort) {
      httpParams = httpParams.set('sort', params.sort);
    }

    return this.http.get<Page<CandidateApplicationResponse>>(
      `${this.baseUrl}/candidate/applications`,
      { params: httpParams },
    );
  }

  // Get applications for a specific job - job-applications
  getApplicationsByJob(
    jobId: string,
    params: {
      page: number;
      size: number;
      applicationStatus?: string | null;
      sort?: string;
    },
  ): Observable<Page<Application>> {
    let httpParams = new HttpParams().set('page', params.page).set('size', params.size);

    if (params.applicationStatus) {
      httpParams = httpParams.set('status', params.applicationStatus);
    }

    if (params.sort) {
      httpParams = httpParams.set('sort', params.sort);
    }

    return this.http.get<Page<Application>>(
      `${this.baseUrl}/recruiter/jobs/${jobId}/applications`,
      { params: httpParams },
    );
  }
  getApplicationById(applicationId: string): Observable<Application> {
    return this.http.get<Application>(`${this.baseUrl}/recruiter/applications/${applicationId}`);
  }

  updateApplicationStatus(applicationId: string, status: ApplicationStatus): Observable<void> {
    console.log(`Updating application ${applicationId} to status ${status}`);
    return this.http.patch<void>(`${this.baseUrl}/recruiter/applications/${applicationId}/status`, {
      status,
    });
  }
}
