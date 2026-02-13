import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardOpeningSurveyComponent } from './guard-opening-survey.component';

describe('GuardOpeningSurveyComponent', () => {
  let component: GuardOpeningSurveyComponent;
  let fixture: ComponentFixture<GuardOpeningSurveyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardOpeningSurveyComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardOpeningSurveyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
