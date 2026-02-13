import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyContactInformationComponent } from './survey-contact-information.component';

describe('SurveyContactInformationComponent', () => {
  let component: SurveyContactInformationComponent;
  let fixture: ComponentFixture<SurveyContactInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyContactInformationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyContactInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
