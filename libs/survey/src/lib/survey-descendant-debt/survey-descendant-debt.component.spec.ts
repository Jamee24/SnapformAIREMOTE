import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyDescendantDebtComponent } from './survey-descendant-debt.component';

describe('SurveyDescendantDebtComponent', () => {
  let component: SurveyDescendantDebtComponent;
  let fixture: ComponentFixture<SurveyDescendantDebtComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SurveyDescendantDebtComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyDescendantDebtComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
