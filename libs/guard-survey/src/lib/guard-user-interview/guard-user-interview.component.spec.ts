import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardUserInterviewComponent } from './guard-user-interview.component';

describe('GuardUserInterviewComponent', () => {
  let component: GuardUserInterviewComponent;
  let fixture: ComponentFixture<GuardUserInterviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardUserInterviewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardUserInterviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
