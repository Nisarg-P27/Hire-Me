import { inject, Injectable } from '@angular/core';
import { Job } from '../models/job';
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { RecruiterJob } from '../models/recruiter-job';
import { Page } from '../../../shared/models/page';
import { JobQueryParams } from '../models/job-query-params';

@Injectable({
  providedIn: 'root',
})
export class JobService {

  private readonly baseUrl = 'http://localhost:8080/api/';
  private readonly http = inject(HttpClient);

  getJobs(params: JobQueryParams): Observable<Page<Job>> {
    return this.http.get<Page<Job>>(`${this.baseUrl}jobs`, {
      params: this.buildQueryParams(params),
    });
  }

  getJobById(id: string): Observable<Job | undefined> {
    return this.http.get<Job>(`${this.baseUrl}jobs/${id}`);
  }

  // to view jobs in private router /recruiter/dashboard
  getRecruiterJobs(params: JobQueryParams): Observable<Page<Job>> {
    return this.http.get<Page<Job>>(`${this.baseUrl}recruiter/jobs`, {
      params: this.buildQueryParams(params),
    });
  }

  getRecruiterJobById(id: string): Observable<Job | undefined> {
    return this.http.get<Job>(`${this.baseUrl}recruiter/jobs/${id}`);
  }

  createJob(job: Partial<Job>): Observable<Job> {
    return this.http.post<Job>(`${this.baseUrl}recruiter/jobs`, job);
  }
  updateJob(id: string, job: Partial<RecruiterJob>): Observable<Job> {
    return this.http.put<Job>(`${this.baseUrl}recruiter/jobs/${id}`, job);
  }
  deleteJob(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}recruiter/jobs/${id}`);
  }

  private buildQueryParams(params: JobQueryParams): HttpParams {
    let httpParams = new HttpParams();

    if (params.page !== undefined) {
      httpParams = httpParams.set('page', params.page);
    }

    if (params.size !== undefined) {
      httpParams = httpParams.set('size', params.size);
    }

    if (params.sort !== undefined) {
      httpParams = httpParams.set('sort', params.sort);
    }

    if (params.title !== undefined) {
      httpParams = httpParams.set('title', params.title);
    }

    if (params.location !== undefined) {
      httpParams = httpParams.set('location', params.location);
    }

    if (params.company !== undefined) {
      httpParams = httpParams.set('company', params.company);
    }

    return httpParams;
  }
}
