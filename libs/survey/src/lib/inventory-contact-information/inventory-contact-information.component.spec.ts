import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InventoryContactInformationComponent } from './inventory-contact-information.component';

describe('SurveyContactInformationComponent', () => {
    let component: InventoryContactInformationComponent;
    let fixture: ComponentFixture<InventoryContactInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [InventoryContactInformationComponent],
    }).compileComponents();

      fixture = TestBed.createComponent(InventoryContactInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
