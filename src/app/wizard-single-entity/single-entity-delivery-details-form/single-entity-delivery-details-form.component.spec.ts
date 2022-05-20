import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { SingleEntityDeliveryDetailsFormComponent } from './single-entity-delivery-details-form.component';

describe('SingleEntityDeliveryDetailsFormComponent', () => {
  let component: SingleEntityDeliveryDetailsFormComponent;
  let fixture: ComponentFixture<SingleEntityDeliveryDetailsFormComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SingleEntityDeliveryDetailsFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SingleEntityDeliveryDetailsFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
