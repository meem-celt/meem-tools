import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { BulkRateDetailsComponent } from './bulk-rate-details.component';

describe('BulkRateDetailsComponent', () => {
  let component: BulkRateDetailsComponent;
  let fixture: ComponentFixture<BulkRateDetailsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ BulkRateDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkRateDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
