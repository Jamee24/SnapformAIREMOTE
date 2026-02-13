import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardSurveyContainerComponent } from './guard-survey-container.component';

describe('GuardSurveyContainerComponent', () => {
  let component: GuardSurveyContainerComponent;
  let fixture: ComponentFixture<GuardSurveyContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardSurveyContainerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardSurveyContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
