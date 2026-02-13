import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardPrivacyPolicyComponent } from './guard-privacy-policy.component';

describe('GuardPrivacyPolicyComponent', () => {
  let component: GuardPrivacyPolicyComponent;
  let fixture: ComponentFixture<GuardPrivacyPolicyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardPrivacyPolicyComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardPrivacyPolicyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
