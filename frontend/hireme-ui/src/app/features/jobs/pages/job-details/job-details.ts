import { Component, inject } from '@angular/core';
import { Job } from '../../models/job';
import { ActivatedRoute, Router } from '@angular/router';
import { JobService } from '../../services/job-service';
import { JobDetailsView } from '../../components/job-details-view/job-details-view';
import { BehaviorSubject, map, Observable, switchMap } from 'rxjs';
import { ApplicationService } from '../../../applications/services/application-service';
import { AuthService } from '../../../auth/services/auth-service';
import { CommonModule } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UserRole } from '../../../auth/models/user-role';

@Component({
  selector: 'app-job-details',
  standalone: true,
  imports: [JobDetailsView, CommonModule],
  templateUrl: './job-details.html',
  styleUrl: './job-details.scss',
})
export class JobDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly jobService = inject(JobService);
  private readonly applicationService = inject(ApplicationService);
  private readonly authService = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);

  private readonly appliedState = new BehaviorSubject(false);

  readonly job$: Observable<Job | undefined> =
    this.route.paramMap.pipe(
      map(params => params.get('id')!),
      switchMap(id => this.jobService.getJobById(id))
    );

  readonly isApplied$ = this.appliedState.asObservable();

  canApply = false;

  constructor() {

    const user = this.authService.currentUser;

    if (!user) {
      this.canApply = true;
      return;
    }

    if (user.role === UserRole.Candidate) {
      this.canApply = true;
    }

  }

  apply() {

    const jobId = this.route.snapshot.paramMap.get('id')!;
    const user = this.authService.currentUser;

    if (this.appliedState.value) {
      this.snackBar.open('Already applied', 'Close', { duration: 3000 });
      return;
    }

    this.applicationService.applyToJob(jobId).subscribe({

      next: () => {

        this.appliedState.next(true);

        this.snackBar.open(
          'Application submitted successfully',
          'Close',
          { duration: 3000 }
        );

      },

      error: () => {

        this.snackBar.open(
          'Failed to apply',
          'Close',
          { duration: 3000 }
        );

      }

    });

  }
}
