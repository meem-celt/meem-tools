import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardMultiDropdownComponent } from './dashboard-multi-dropdown.component';

describe('DashboardMultiDropdownComponent', () => {
  let component: DashboardMultiDropdownComponent;
  let fixture: ComponentFixture<DashboardMultiDropdownComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DashboardMultiDropdownComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardMultiDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
