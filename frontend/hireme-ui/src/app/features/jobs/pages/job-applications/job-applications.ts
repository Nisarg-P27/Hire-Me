import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

import { JobService } from '../../../jobs/services/job-service';
import { ApplicationService } from '../../../applications/services/application-service';
import { ViewState } from '../../models/view-state';
import { Application } from '../../../applications/models/application';
import { Job } from '../../models/job';
import { Page } from '../../../../shared/models/page';
import { ApplicationStatus } from '../../../applications/models/application-status';

type JobApplicationsData = {
  job: Job;
  page: Page<Application>;
};

type QueryParams = {
  page: number;
  applicationStatus: string | null;
  sort: string;
};

@Component({
  standalone: true,
  selector: 'app-job-applications',
  templateUrl: './job-applications.html',
  styleUrls: ['./job-applications.scss'],
  imports: [
    CommonModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatSelectModule
  ]
})
export class JobApplications {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly jobService = inject(JobService);
  private readonly applicationService = inject(ApplicationService);

  readonly statuses = Object.values(ApplicationStatus);

  // -------------------------
  // Query Parsing Layer
  // -------------------------
  readonly query$ = this.route.queryParams.pipe(
    map(params => ({
      page: Number(params['page'] ?? 0),
      applicationStatus: params['status'] ?? null,
      sort: params['sort'] ?? 'appliedAt,desc'
    }) as QueryParams)
  );

  // -------------------------
  // ViewState Stream
  // -------------------------
  readonly viewState$ = combineLatest([
    this.route.paramMap,
    this.query$
  ]).pipe(
    switchMap(([params, query]) => {
      const jobId = params.get('id')!;
      const size = 10;

      return this.jobService.getRecruiterJobById(jobId).pipe(

        switchMap(job => {
          if (!job) {
            return of({
              status: 'error',
              message: 'Job not found'
            } as ViewState<JobApplicationsData>);
          }

          return this.applicationService.getApplicationsByJob(jobId, {
            page: query.page,
            size,
            applicationStatus: query.applicationStatus,
            sort: query.sort
          }).pipe(
            map(res =>
              res.content.length
                ? ({
                    status: 'success',
                    data: { job, page: res }
                  } as ViewState<JobApplicationsData>)
                : ({
                    status: 'empty'
                  } as ViewState<JobApplicationsData>)
            )
          );
        }),

        catchError(() =>
          of({
            status: 'error',
            message: 'Failed to load applications'
          } as ViewState<JobApplicationsData>)
        ),

        startWith({
          status: 'loading'
        } as ViewState<JobApplicationsData>)
      );
    })
  );

  // -------------------------
  // UI → Router Handlers
  // -------------------------
onStatusChange(status: string | null): void {
  const normalizedStatus = status && status.trim() ? status : null;

  this.router.navigate([], {
    queryParams: {
      status: normalizedStatus,
      page: 0
    },
    queryParamsHandling: 'merge'
  });
}


  onSortChange(sort: string): void {
    this.router.navigate([], {
      queryParams: { sort, page: 0 },
      queryParamsHandling: 'merge'
    });
  }

  onPageChange(event: PageEvent): void {
    this.router.navigate([], {
      queryParams: { page: event.pageIndex },
      queryParamsHandling: 'merge'
    });
  }

  openApplication(application: Application): void {
    this.router.navigate(['/recruiter/applications', application.id]);
  }

  // -------------------------
  // Snapshot helpers (UI binding)
  // -------------------------
  get currentStatus(): string | null {
    return this.route.snapshot.queryParamMap.get('status');
  }

  get currentSort(): string {
    return this.route.snapshot.queryParamMap.get('sort') ?? 'appliedAt,desc';
  }
}