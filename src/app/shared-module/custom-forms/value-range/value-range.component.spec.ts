import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ValueRangeComponent } from './value-range.component';

describe('ValueRangeComponent', () => {
  let component: ValueRangeComponent;
  let fixture: ComponentFixture<ValueRangeComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ValueRangeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ValueRangeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
