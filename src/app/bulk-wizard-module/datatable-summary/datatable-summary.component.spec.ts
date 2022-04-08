import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DatatableSummaryComponent } from './datatable-summary.component';

describe('DatatableSummaryComponent', () => {
  let component: DatatableSummaryComponent;
  let fixture: ComponentFixture<DatatableSummaryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DatatableSummaryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DatatableSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
