import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CandidateApplicationsPage } from './candidate-applications-page';

describe('CandidateApplicationsPage', () => {
  let component: CandidateApplicationsPage;
  let fixture: ComponentFixture<CandidateApplicationsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CandidateApplicationsPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CandidateApplicationsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
