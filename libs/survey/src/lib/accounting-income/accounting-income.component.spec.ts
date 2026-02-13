import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccountingIncomeComponent } from './accounting-income.component';

describe('AccountingIncomeComponent', () => {
  let component: AccountingIncomeComponent;
  let fixture: ComponentFixture<AccountingIncomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AccountingIncomeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AccountingIncomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
