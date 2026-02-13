import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardSourceIncomeComponent } from './guard-source-income.component';

describe('GuardSourceIncomeComponent', () => {
  let component: GuardSourceIncomeComponent;
  let fixture: ComponentFixture<GuardSourceIncomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardSourceIncomeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardSourceIncomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
