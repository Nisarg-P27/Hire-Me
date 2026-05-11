import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { switchMap, map, catchError, of, Subject, startWith } from 'rxjs';

import { User } from '../../../auth/models/user';
import { AuthService } from '../../../auth/services/auth-service';
import { ViewState } from '../../../jobs/models/view-state';

import { CandidateProfile } from '../../models/candidate_profile';
import { CandidateProfileService } from '../../services/candidate-profile-service';
import { CandidateProfileForm } from '../../components/candidate-profile-form/candidate-profile-form';

import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { ResumeService } from '../../services/resume-service/resume-service';
import { UpdateCandidateProfileRequest } from '../../models/update-profile-request';

interface ProfilePageData {
  user: User;
  profile: CandidateProfile;
}

@Component({
  selector: 'app-candidate-profile',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatDividerModule,
    MatChipsModule,
    MatIconModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    CandidateProfileForm,
  ],
  templateUrl: './candidate-profile-page.html',
  styleUrl: './candidate-profile-page.scss',
})
export class CandidateProfilePage {
  private readonly authService = inject(AuthService);
  private readonly profileService = inject(CandidateProfileService);
  private readonly dialog = inject(MatDialog);
  private readonly resumeService = inject(ResumeService);

  readonly editMode = signal(false);

  /**
   * reload trigger for refreshing profile after update
   */
  private readonly reload$ = new Subject<void>();

  readonly profileState$ = this.reload$.pipe(
    startWith(void 0),
    switchMap(() => this.authService.currentUser$),
    switchMap((user) => {
      if (!user) {
        return of({
          status: 'error',
          message: 'User not authenticated',
        } as ViewState<ProfilePageData>);
      }
      
      return this.profileService.getProfile().pipe(
        map(
          (profile) =>
            (
              console.log(profile.resumeMeta)
              ,{
              status: 'success',
              data: { user, profile },
            }) as ViewState<ProfilePageData>,
        ),
        catchError(() =>
          of({
            status: 'error',
            message: 'Failed to load profile',
          } as ViewState<ProfilePageData>),
        ),
      );
    }),
  );

  enableEdit(): void {
    this.editMode.set(true);
  }

  disableEdit(): void {
    this.editMode.set(false);
  }


  onSave( payload: { request: UpdateCandidateProfileRequest; resumeFile: File | null }): void {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      data: {
        title: 'Save profile changes?',
        message: 'Your profile will be updated with the new information.',
      },
    });

      dialogRef.afterClosed().subscribe((confirmed) => {
    if (!confirmed) return;

    const formData = new FormData();

    formData.append(
      'data',
      new Blob([JSON.stringify(payload.request)], { type: 'application/json' })
    );
    if (payload.resumeFile) {
      formData.append('file', payload.resumeFile);
    }
    console.log('FormData prepared with request:', payload.request, 'and resume file:', payload.resumeFile);

    this.profileService.updateProfile(formData).subscribe({
      next: () => {
        this.editMode.set(false);
        this.reload$.next();
      },
      error: () => {
        console.error('Failed to update profile');
      },
    });
  });
}

  onCancel(): void {
    this.editMode.set(false);
  }

  viewResume(): void {
  const newTab = window.open('', '_blank');

  this.resumeService.getResumeUrl().subscribe({
    next: (res: any) => {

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
}
