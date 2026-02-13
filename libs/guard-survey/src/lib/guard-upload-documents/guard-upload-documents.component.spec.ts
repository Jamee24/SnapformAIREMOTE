import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardUploadDocumentsComponent } from './guard-upload-documents.component';

describe('GuardUploadDocumentsComponent', () => {
  let component: GuardUploadDocumentsComponent;
  let fixture: ComponentFixture<GuardUploadDocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardUploadDocumentsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardUploadDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
