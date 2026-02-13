import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccountingExpensesComponent } from './accounting-expenses.component';

describe('AccountingExpensesComponent', () => {
  let component: AccountingExpensesComponent;
  let fixture: ComponentFixture<AccountingExpensesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AccountingExpensesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AccountingExpensesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
