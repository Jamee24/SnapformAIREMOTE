import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardContactInfoComponent } from './guard-contact-info.component';

describe('GuardContactInfoComponent', () => {
  let component: GuardContactInfoComponent;
  let fixture: ComponentFixture<GuardContactInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardContactInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardContactInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
