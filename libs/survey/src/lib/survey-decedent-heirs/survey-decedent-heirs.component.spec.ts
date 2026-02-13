import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyDecedentHeirsComponent } from './survey-decedent-heirs.component';

describe('SurveyDecedentHeirsComponent', () => {
  let component: SurveyDecedentHeirsComponent;
  let fixture: ComponentFixture<SurveyDecedentHeirsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyDecedentHeirsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyDecedentHeirsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
