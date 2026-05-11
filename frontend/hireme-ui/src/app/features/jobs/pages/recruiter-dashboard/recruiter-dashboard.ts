import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap, map, catchError, of, startWith, shareReplay } from 'rxjs';

import { JobService } from '../../services/job-service';
import { Job } from '../../models/job';
import { ViewState } from '../../models/view-state';
import { Page } from '../../../../shared/models/page';
import { JobQueryParams } from '../../models/job-query-params';

import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { RecruiterJobForm } from '../../components/recruiter-job-form/recruiter-job-form';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';

import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';


@Component({
  selector: 'app-recruiter-dashboard',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatIcon,
    MatPaginatorModule,
    MatSelectModule,
    MatFormFieldModule,
    CommonModule,
    RouterModule,
    RecruiterJobForm,
  ],
  templateUrl: './recruiter-dashboard.html',
  styleUrl: './recruiter-dashboard.scss',
})
export class RecruiterDashboard {
  private readonly jobService = inject(JobService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  isCreatingJob = false;
  editingJob: Job | null = null;

readonly query$ = this.route.queryParams.pipe(
  map(params => {
    const page = toInt(params['page'], 0);
    const size = toInt(params['size'], 10);

    const sort = (params['sort'] as string | undefined) ?? undefined;
      const title = (params['title'] as string | undefined) ?? undefined;
      const location = (params['location'] as string | undefined) ?? undefined;
      const company = (params['company'] as string | undefined) ?? undefined;
    return {
      page,
      size,
      sort,
      title,
      location,
      company
    } as JobQueryParams;
  }),
  shareReplay({ bufferSize: 1, refCount: true })
);

readonly viewState$ = this.query$.pipe(
  switchMap(query =>
    this.jobService.getRecruiterJobs(query).pipe(
      map(res =>
        res.content.length
          ? { status: 'success' as const, data: res }
          : { status: 'empty' as const }
      ),
      catchError(() =>
        of({
          status: 'error',
          message: 'Failed to load dashboard.'
        } as ViewState<Page<Job>>)
      ),
      startWith({
        status: 'loading'
      } as ViewState<Page<Job>>)
    )
  )
);

  // ---------------- PAGINATION AND FILTER----------------
  onPageChange(event: PageEvent): void {
    this.router.navigate([], {
      queryParams: {
        page: event.pageIndex,
        size: event.pageSize,
      },
      queryParamsHandling: 'merge',
    });
  }
  onSortChange(sort: string): void {
  this.router.navigate([], {
    queryParams: {
      sort: sort || null,
      page: 0
    },
    queryParamsHandling: 'merge',
  });
}

  // ---------------- UI ACTIONS ----------------

  openCreateForm(): void {
    this.editingJob = null;
    this.isCreatingJob = true;
  }

  openEditForm(job: Job): void {
    this.jobService.getRecruiterJobById(job.id).subscribe((fullJob) => {
      if (!fullJob) return;

      this.editingJob = fullJob;
      this.isCreatingJob = true;
    });
  }

  closeForm(): void {
    this.isCreatingJob = false;
    this.editingJob = null;
  }

  submitJob(jobData: Partial<Job>): void {
    const request$ = this.editingJob
      ? this.jobService.updateJob(this.editingJob.id!, jobData)
      : this.jobService.createJob(jobData);

    request$.subscribe(() => {
      this.closeForm();
      this.router.navigate([], { queryParamsHandling: 'merge' });
    });
  }

  deleteJob(id: string): void {
    this.jobService.deleteJob(id).subscribe(() => {
      this.router.navigate([], { queryParamsHandling: 'merge' });
    });
  }
}
function toInt(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
