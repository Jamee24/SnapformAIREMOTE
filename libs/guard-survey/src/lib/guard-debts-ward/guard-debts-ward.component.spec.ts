import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardDebtsWardComponent } from './guard-debts-ward.component';

describe('GuardDebtsWardComponent', () => {
  let component: GuardDebtsWardComponent;
  let fixture: ComponentFixture<GuardDebtsWardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardDebtsWardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardDebtsWardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
