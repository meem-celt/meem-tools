import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardMutliSelectDropdownComponent } from './dashboard-multi-select-dropdown.component';

describe('DashboardMutliSelectDropdownComponent', () => {
  let component: DashboardMutliSelectDropdownComponent;
  let fixture: ComponentFixture<DashboardMutliSelectDropdownComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DashboardMutliSelectDropdownComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardMutliSelectDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
