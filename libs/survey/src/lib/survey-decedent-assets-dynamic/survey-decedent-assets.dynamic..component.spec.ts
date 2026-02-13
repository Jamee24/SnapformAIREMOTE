import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyDecedentAssetsComponent } from './survey-decedent-assets.component';

describe('SurveyDecedentAssetsComponent', () => {
  let component: SurveyDecedentAssetsComponent;
  let fixture: ComponentFixture<SurveyDecedentAssetsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyDecedentAssetsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyDecedentAssetsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
