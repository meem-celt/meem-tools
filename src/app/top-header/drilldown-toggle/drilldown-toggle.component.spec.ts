import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DrilldownToggleComponent } from './drilldown-toggle.component';

describe('DrilldownToggleComponent', () => {
  let component: DrilldownToggleComponent;
  let fixture: ComponentFixture<DrilldownToggleComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DrilldownToggleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrilldownToggleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
