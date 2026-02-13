import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyChoiceQuestionsComponent } from './survey-choice-questions.component';

describe('SurveyChoiceQuestionsComponent', () => {
  let component: SurveyChoiceQuestionsComponent;
  let fixture: ComponentFixture<SurveyChoiceQuestionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyChoiceQuestionsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyChoiceQuestionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
