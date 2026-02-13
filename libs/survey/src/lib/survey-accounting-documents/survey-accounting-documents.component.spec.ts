import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyAccoutingDocumentsComponent } from './survey-accounting-documents.component';

describe('SurveyDocumentsComponent', () => {
    let component: SurveyAccoutingDocumentsComponent;
  let fixture: ComponentFixture<SurveyAccoutingDocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [SurveyAccoutingDocumentsComponent],
    }).compileComponents();

      fixture = TestBed.createComponent(SurveyAccoutingDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
