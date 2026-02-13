import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardNextKinComponent } from './guard-next-kin.component';

describe('GuardNextKinComponent', () => {
  let component: GuardNextKinComponent;
  let fixture: ComponentFixture<GuardNextKinComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardNextKinComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardNextKinComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
