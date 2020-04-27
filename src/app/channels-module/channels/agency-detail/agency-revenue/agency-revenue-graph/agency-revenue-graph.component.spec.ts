import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyRevenueGraphComponent } from './agency-revenue-graph.component';

describe('AgencyRevenueGraphComponent', () => {
  let component: AgencyRevenueGraphComponent;
  let fixture: ComponentFixture<AgencyRevenueGraphComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AgencyRevenueGraphComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AgencyRevenueGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
