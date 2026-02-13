import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyDecedentInformationComponent } from './survey-decedent-information.component';

describe('SurveyDecedentInformationComponent', () => {
  let component: SurveyDecedentInformationComponent;
  let fixture: ComponentFixture<SurveyDecedentInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyDecedentInformationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyDecedentInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
