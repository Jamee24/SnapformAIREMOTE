import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyAdditionalAssetsComponent } from './survey-additional-assets.component';

describe('SurveyAdditionalAssetsComponent', () => {
  let component: SurveyAdditionalAssetsComponent;
  let fixture: ComponentFixture<SurveyAdditionalAssetsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SurveyAdditionalAssetsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyAdditionalAssetsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
