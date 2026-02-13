import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InventoryDocumentsComponent } from './inventory-documents.component';

describe('InventoryDocumentsComponent', () => {
  let component: InventoryDocumentsComponent;
  let fixture: ComponentFixture<InventoryDocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InventoryDocumentsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InventoryDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
