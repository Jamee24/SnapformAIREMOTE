import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuardWardInfoComponent } from './guard-ward-info.component';

describe('GuardWardInfoComponent', () => {
  let component: GuardWardInfoComponent;
  let fixture: ComponentFixture<GuardWardInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuardWardInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuardWardInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
