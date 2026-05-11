import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap, catchError, of, map, startWith, shareReplay } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

import { JobCard } from '../../components/job-card/job-card';
import { JobSearchPanel } from '../../components/job-search-panel/job-search-panel';
import { JobService } from '../../services/job-service';
import { ViewState } from '../../models/view-state';
import { Job } from '../../models/job';
import { Page } from '../../../../shared/models/page';
import { JobQueryParams } from '../../models/job-query-params';
import { JobFilters } from '../../models/job-filters';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    JobCard,
    JobSearchPanel,
  ],
  templateUrl: './job-list.html',
  styleUrls: ['./job-list.scss'],
})
export class JobList {

  private readonly jobService = inject(JobService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  isSearchOpen = false; // UI-only state (source of truth remains router query params)

  readonly query$ = this.route.queryParams.pipe(
    map(params => {
      const page = toInt(params['page'], 0);
      const size = toInt(params['size'], 10);

      const sort = (params['sort'] as string | undefined) ?? undefined;
      const title = (params['title'] as string | undefined) ?? undefined;
      const location = (params['location'] as string | undefined) ?? undefined;
      const company = (params['company'] as string | undefined) ?? undefined;

      const queryparams : JobQueryParams = {
        page,
        size,
        sort,
        title,
        location,
        company,
      };
      return queryparams;
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly viewState$ = this.query$.pipe(
    switchMap(query => {
      return this.jobService.getJobs(query).pipe(
        map(res =>
          res.content.length
            ? ({
                status: 'success' as const,
                data: res
              })
            : ({
                status: 'empty' as const
              })
        ),
        catchError(() =>
          of({
            status: 'error',
            message: 'Failed to load jobs'
          } as ViewState<Page<Job>>)
        ),
        startWith({
          status: 'loading'
        } as ViewState<Page<Job>>)
      );
    })
  );

  onPageChange(event: PageEvent): void {
    this.router.navigate([], {
      queryParams: {
        page: event.pageIndex,
        size: event.pageSize
      },
      queryParamsHandling: 'merge',
    });
  }

  onSortChange(sort: string): void {
    this.router.navigate([], {
      queryParams: {
        sort: sort || null,
        page: 0 // reset page when sort changes
      },
      queryParamsHandling: 'merge',
    });
  }

  onOpenSearch(): void {
    this.isSearchOpen = true;
  }

  onCloseSearch(): void {
    this.isSearchOpen = false;
  }

  onApplyFilters(filters: JobFilters): void {
    this.router.navigate([], {
      queryParams: {
        title: filters.title?.trim() || null,
        location: filters.location?.trim() || null,
        company: filters.company?.trim() || null,
        page: 0,
      },
      queryParamsHandling: 'merge',
    });
    this.isSearchOpen = false;
  }

}

function toInt(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}