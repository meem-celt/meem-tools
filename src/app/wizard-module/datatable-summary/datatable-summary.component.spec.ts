import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DatatableSummaryComponent } from './datatable-summary.component';

describe('DatatableSummaryComponent', () => {
  let component: DatatableSummaryComponent;
  let fixture: ComponentFixture<DatatableSummaryComponent>;

  beforeEach(async(() => {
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
