import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardEmptyComponent } from './dashboard-empty.component';

describe('DashboardEmptyComponent', () => {
  let component: DashboardEmptyComponent;
  let fixture: ComponentFixture<DashboardEmptyComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DashboardEmptyComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardEmptyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
