import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { InventoryWidgetComponent } from './inventory-widget.component';

describe('InventoryWidgetComponent', () => {
  let component: InventoryWidgetComponent;
  let fixture: ComponentFixture<InventoryWidgetComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ InventoryWidgetComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InventoryWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
