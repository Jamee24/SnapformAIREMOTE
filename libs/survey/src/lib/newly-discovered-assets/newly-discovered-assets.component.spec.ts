import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewlyDicoveredAssetsComponent } from './newly-discovered-assets.component';

describe('NewlyDicoveredAssetsComponent', () => {
  let component: NewlyDicoveredAssetsComponent;
  let fixture: ComponentFixture<NewlyDicoveredAssetsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        declarations: [NewlyDicoveredAssetsComponent],
    }).compileComponents();

      fixture = TestBed.createComponent(NewlyDicoveredAssetsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
