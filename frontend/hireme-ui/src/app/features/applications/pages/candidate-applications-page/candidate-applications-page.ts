import { Component, inject } from '@angular/core';
import { ViewState } from '../../../jobs/models/view-state';
import { ApplicationService } from '../../services/application-service';
import { catchError, map, of, startWith, switchMap, shareReplay, combineLatest } from 'rxjs';
import { CandidateApplicationResponse } from '../../models/candidate-application-response';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { Page } from '../../../../shared/models/page';
import { ActivatedRoute, Router } from '@angular/router';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { ApplicationStatus } from '../../models/application-status';
import { ResumeService } from '../../../profile/services/resume-service/resume-service';
type QueryParams = {
  page: number;
  applicationStatus: string | null;
  sort: string;
};
@Component({
  selector: 'app-candidate-applications-page',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    CommonModule,
    MatChipsModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatSelectModule,
  ],
  templateUrl: './candidate-applications-page.html',
  styleUrl: './candidate-applications-page.scss',
})
export class CandidateApplicationsPage {
  private readonly applicationService = inject(ApplicationService);
  private readonly resumeService = inject(ResumeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly statuses = Object.values(ApplicationStatus);

  // ========================
  // QUERY PARAMS
  // ========================
  readonly query$ = this.route.queryParams.pipe(
    map(
      (params) =>
        ({
          page: Number(params['page'] ?? 0),
          applicationStatus: params['status'] ?? null,
          sort: params['sort'] ?? 'appliedAt,desc',
        }) as QueryParams,
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  // ========================
  // DATA FLOW
  // ========================
  readonly viewState$ = combineLatest([this.route.paramMap, this.query$]).pipe(
    switchMap(([params, query]) => {
      const size = 10;

      return this.applicationService
        .getCandidateApplications({
          page: query.page,
          size,
          applicationStatus: query.applicationStatus,
          sort: query.sort,
        })
        .pipe(
          map((res) =>
            res.content.length
              ? ({ status: 'success' as const, data: res } as ViewState<
                  Page<CandidateApplicationResponse>
                >)
              : ({ status: 'empty' as const } as ViewState<Page<CandidateApplicationResponse>>),
          ),
          catchError(() =>
            of({
              status: 'error',
              message: 'Failed to load applications',
            } as ViewState<Page<CandidateApplicationResponse>>),
          ),
          startWith({
            status: 'loading',
          } as ViewState<Page<CandidateApplicationResponse>>),
        );
    }),
  );
  // readonly viewState$ = this.query$.pipe(
  //   switchMap(query =>
  //     this.applicationService.getCandidateApplications(query).pipe(
  //       map(res =>
  //         res.content.length
  //           ? { status: 'success' as const, data: res }
  //           : { status: 'empty' as const }
  //       ),
  //       catchError(() =>
  //         of({
  //           status: 'error',
  //           message: 'Failed to load applications'
  //         } as ViewState<Page<CandidateApplicationResponse>>)
  //       ),
  //       startWith({
  //         status: 'loading'
  //       } as ViewState<Page<CandidateApplicationResponse>>)
  //     )
  //   )
  // );

  // ========================
  // EVENTS
  // ========================


 
  onPageChange(event: PageEvent): void {
    this.router.navigate([], {
      queryParams: {
        page: event.pageIndex,
        size: event.pageSize,
      },
      queryParamsHandling: 'merge',
    });
  }

  onStatusChange(status: string | null): void {
    const normalized = status && status.trim() ? status : null;

    this.router.navigate([], {
      queryParams: {
        status: normalized,
        page: 0,
      },
      queryParamsHandling: 'merge',
    });
  }

  onSortChange(sort: string): void {
    this.router.navigate([], {
      queryParams: {
        sort: sort || null,
        page: 0,
      },
      queryParamsHandling: 'merge',
    });
  }
    get currentStatus(): string | null {
    return this.route.snapshot.queryParamMap.get('status');
  }

  get currentSort(): string {
    return this.route.snapshot.queryParamMap.get('sort') ?? 'appliedAt,desc';
  }
}

function toInt(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
