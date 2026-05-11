import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
  FormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { CandidateProfile, Experience, Education } from '../../models/candidate_profile';
import { UpdateCandidateProfileRequest } from '../../models/update-profile-request';

@Component({
  selector: 'app-candidate-profile-form',
  standalone: true,
  templateUrl: './candidate-profile-form.html',
  styleUrls: ['./candidate-profile-form.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
  ],
})
export class CandidateProfileForm implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input({ required: true }) profile!: CandidateProfile;
  @Input({ required: true }) candidateId!: string;

  @Output() save = new EventEmitter<{
    request: UpdateCandidateProfileRequest;
    resumeFile: File | null;
  }>();
  @Output() cancel = new EventEmitter<void>();

  selectedResumeFile: File | null = null;

  form: FormGroup = this.fb.group({
    phone: [''],
    experiences: this.fb.array([]),
    educations: this.fb.array([]),
    skills: [''],
    hobbies: [''],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['profile'] && this.profile) {
      this.initializeForm();
    }
  }

  // ---------- Getters ----------

  get experiences(): FormArray<FormGroup> {
    return this.form.get('experiences') as FormArray<FormGroup>;
  }

  get educations(): FormArray<FormGroup> {
    return this.form.get('educations') as FormArray<FormGroup>;
  }

  // ---------- Initialization ----------

 private initializeForm(): void {
  const profile = this.profile;

  this.selectedResumeFile = null;

  this.form.patchValue({
    phone: profile.phone,
    skills: profile.skills.join(', '),
    hobbies: profile.hobbies.join(', '),
  });

  this.experiences.clear();
  profile.experiences.forEach((exp) =>
    this.experiences.push(this.createExperienceGroup(exp))
  );

  this.educations.clear();
  profile.educations.forEach((edu) =>
    this.educations.push(this.createEducationGroup(edu))
  );
}

  // ---------- Create Groups ----------

  private createExperienceGroup(exp?: Experience): FormGroup {
    return this.fb.group({
      jobTitle: [exp?.jobTitle ?? '', Validators.required],
      company: [exp?.company ?? '', Validators.required],
      yearsOfExperience: [exp?.yearsOfExperience ?? 0],
      jobDescription: [exp?.jobDescription ?? ''],
      startDate: [exp?.startDate ?? ''],
      endDate: [exp?.endDate ?? ''],
    });
  }

  private createEducationGroup(edu?: Education): FormGroup {
    return this.fb.group({
      degree: [edu?.degree ?? '', Validators.required],
      institution: [edu?.institution ?? '', Validators.required],
      fieldOfStudy: [edu?.fieldOfStudy ?? ''],
      startDate: [edu?.startDate ?? ''],
      endDate: [edu?.endDate ?? ''],
      cgpa: [edu?.cgpa ?? ''],
    });
  }

  // ---------- Add / Remove ----------

  addExperience(): void {
    this.experiences.push(this.createExperienceGroup());
  }

  removeExperience(index: number): void {
    this.experiences.removeAt(index);
  }

  addEducation(): void {
    this.educations.push(this.createEducationGroup());
  }

  removeEducation(index: number): void {
    this.educations.removeAt(index);
  }

  // ---------- Resume Upload ----------

  onResumeSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file = input.files[0];

    this.selectedResumeFile = file;

    // this.resumeSelected.emit(file);
  }

  // ---------- Save ----------

  onSave(): void {
    const raw = this.form.getRawValue();

    const result: UpdateCandidateProfileRequest = {
      phone: raw.phone,
      experiences: raw.experiences,
      educations: raw.educations,
      skills: raw.skills
        .split(',')
        .map((s: string) => s.trim())
        .filter((s: string) => s),
      hobbies: raw.hobbies
        .split(',')
        .map((h: string) => h.trim())
        .filter((h: string) => h),
    };

    this.save.emit({
      request: result,
      resumeFile: this.selectedResumeFile
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
