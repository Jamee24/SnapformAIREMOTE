import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccountingAssetsDetailsComponent } from './accounting-assets-details.component';

describe('AccountingAssetsDetailsComponent', () => {
  let component: AccountingAssetsDetailsComponent;
  let fixture: ComponentFixture<AccountingAssetsDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AccountingAssetsDetailsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AccountingAssetsDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
