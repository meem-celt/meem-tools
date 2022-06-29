import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DashboardMultiDropdownComponent } from './dashboard-multi-dropdown.component';

describe('DashboardMultiDropdownComponent', () => {
  let component: DashboardMultiDropdownComponent;
  let fixture: ComponentFixture<DashboardMultiDropdownComponent>;

  beforeEach(waitForAsync(() => {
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
