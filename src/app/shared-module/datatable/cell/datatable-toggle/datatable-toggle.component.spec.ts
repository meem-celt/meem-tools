import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DatatableToggleComponent } from './datatable-toggle.component';

describe('DatatableToggleComponent', () => {
  let component: DatatableToggleComponent;
  let fixture: ComponentFixture<DatatableToggleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DatatableToggleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DatatableToggleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
