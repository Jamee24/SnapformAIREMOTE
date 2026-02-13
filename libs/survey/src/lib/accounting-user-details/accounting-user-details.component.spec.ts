import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccountingUserDetailsComponent } from './accounting-user-details.component';

describe('AccountingUserDetailsComponent', () => {
  let component: AccountingUserDetailsComponent;
  let fixture: ComponentFixture<AccountingUserDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AccountingUserDetailsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AccountingUserDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
