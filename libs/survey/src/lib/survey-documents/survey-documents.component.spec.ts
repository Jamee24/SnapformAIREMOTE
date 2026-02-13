import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyDocumentsComponent } from './survey-documents.component';

describe('SurveyDocumentsComponent', () => {
  let component: SurveyDocumentsComponent;
  let fixture: ComponentFixture<SurveyDocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyDocumentsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
