import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OpeningSurveyComponent } from './opening-survey.component';

describe('OpeningSurveyComponent', () => {
  let component: OpeningSurveyComponent;
  let fixture: ComponentFixture<OpeningSurveyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpeningSurveyComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OpeningSurveyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
