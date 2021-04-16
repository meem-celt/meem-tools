import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DeliveryDetailsFormComponent } from './delivery-details-form.component';

describe('DeliveryDetailsFormComponent', () => {
  let component: DeliveryDetailsFormComponent;
  let fixture: ComponentFixture<DeliveryDetailsFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DeliveryDetailsFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DeliveryDetailsFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
