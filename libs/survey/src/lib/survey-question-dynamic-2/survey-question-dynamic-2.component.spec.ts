import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyPrivacyPolicyComponent } from './survey-privacy-policy.component';

describe('SurveyPrivacyPolicyComponent', () => {
  let component: SurveyPrivacyPolicyComponent;
  let fixture: ComponentFixture<SurveyPrivacyPolicyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyPrivacyPolicyComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyPrivacyPolicyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
