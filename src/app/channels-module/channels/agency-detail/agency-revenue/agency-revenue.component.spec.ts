import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyRevenueComponent } from './agency-revenue.component';

describe('AgencyRevenueComponent', () => {
  let component: AgencyRevenueComponent;
  let fixture: ComponentFixture<AgencyRevenueComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AgencyRevenueComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AgencyRevenueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
