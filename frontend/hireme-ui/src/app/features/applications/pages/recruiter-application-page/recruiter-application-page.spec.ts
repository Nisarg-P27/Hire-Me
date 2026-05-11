import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecruiterApplicationPage } from './recruiter-application-page';

describe('RecruiterApplicationPage', () => {
  let component: RecruiterApplicationPage;
  let fixture: ComponentFixture<RecruiterApplicationPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecruiterApplicationPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RecruiterApplicationPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
