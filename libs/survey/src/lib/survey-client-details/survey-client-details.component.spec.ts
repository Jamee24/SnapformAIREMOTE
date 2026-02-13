import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyClientDetailsComponent } from './survey-client-details.component';

describe('SurveyClientDetailsComponent', () => {
    let component: SurveyClientDetailsComponent;
    let fixture: ComponentFixture<SurveyClientDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [SurveyClientDetailsComponent],
    }).compileComponents();

      fixture = TestBed.createComponent(SurveyClientDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
