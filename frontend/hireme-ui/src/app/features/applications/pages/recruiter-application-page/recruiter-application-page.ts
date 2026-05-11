import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';

import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog } from '@angular/material/dialog';

import { Application } from '../../models/application';
import { ApplicationStatus } from '../../models/application-status';
import { ApplicationService } from '../../services/application-service';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { ViewState } from '../../../jobs/models/view-state';
import { ResumeService, URLResponse } from '../../../profile/services/resume-service/resume-service';

@Component({
  selector: 'app-recruiter-application-page',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatListModule,
    MatDividerModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  templateUrl: './recruiter-application-page.html',
  styleUrl: './recruiter-application-page.scss',
})
export class RecruiterApplicationPage {

  // ========================
  // Dependencies (DI)
  // ========================
  private readonly route = inject(ActivatedRoute);
  private readonly applicationService = inject(ApplicationService);
  private readonly resumeService = inject(ResumeService);
  private readonly dialog = inject(MatDialog);

  // ========================
  // Constants
  // ========================
  readonly statuses = Object.values(ApplicationStatus);

  // ========================
  // ViewState
  // ========================
  readonly viewState$ = this.route.paramMap.pipe(
    map(params => params.get('id')!),

    switchMap(applicationId =>
      this.applicationService.getApplicationById(applicationId).pipe(

        map(application =>
          application
            ? ({ status: 'success', data: application } as ViewState<Application>)
            : ({ status: 'error', message: 'Application not found' } as ViewState<Application>)
        ),

        catchError(() =>
          of({ status: 'error', message: 'Failed to load application' } as ViewState<Application>)
        ),

        startWith({ status: 'loading' } as ViewState<Application>)
      )
    )
  );

  // ========================
  // Events
  // ========================

  viewResume(candidateId: string): void {
    const newTab = window.open('', '_blank');

    this.resumeService.getCandidateResumeUrl(candidateId).subscribe({
      next: (res: URLResponse) => {
        if (newTab && res.url) {
          newTab.location.href = res.url;
        } else {
          console.error('Invalid resume URL', res.url);
          newTab?.close();
        }
      },
      error: () => {
        console.error('Failed to fetch resume URL');
        newTab?.close();
      }
    });
  }

  onStatusChange(app: Application, newStatus: ApplicationStatus): void {

    if (newStatus === app.status) return;

    const requiresConfirmation =
      newStatus === ApplicationStatus.Accepted ||
      newStatus === ApplicationStatus.Rejected;

    if (requiresConfirmation) {
      const confirmRef = this.dialog.open(ConfirmDialog, {
        data: {
          title: 'Confirm Status Change',
          message: `Mark as ${newStatus}?`,
        },
      });

      confirmRef.afterClosed().subscribe(confirmed => {
        if (!confirmed) return;
        this.performStatusUpdate(app, newStatus);
      });

      return;
    }

    this.performStatusUpdate(app, newStatus);
  }

  // ========================
  // Private Helpers
  // ========================

  private performStatusUpdate(app: Application, status: ApplicationStatus): void {

    this.applicationService
      .updateApplicationStatus(app.id, status)
      .subscribe({
        next: () => {
          // NOTE: temporary mutation (kept intentionally)
          // should be replaced with stream refresh later
          app.status = status;
        },
        error: (error) => {
          console.error('Failed to update application status', error);
        }
      });
  }
}