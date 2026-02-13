import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardInventroyDebtsWardComponent } from './guard-inventroy-debts-ward.component';

describe('GuardInventroyDebtsWardComponent', () => {
  let component: GuardInventroyDebtsWardComponent;
  let fixture: ComponentFixture<GuardInventroyDebtsWardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GuardInventroyDebtsWardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardInventroyDebtsWardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
