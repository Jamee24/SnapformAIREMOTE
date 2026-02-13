import { ComponentFixture, TestBed } from "@angular/core/testing";
import { SurveyClientDetailsDialogComponent } from "./survey-client-details-dialog.component";


describe('SurveyClientDetailsComponent', () => {
    let component: SurveyClientDetailsDialogComponent;
    let fixture: ComponentFixture<SurveyClientDetailsDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [SurveyClientDetailsDialogComponent],
    }).compileComponents();

      fixture = TestBed.createComponent(SurveyClientDetailsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
