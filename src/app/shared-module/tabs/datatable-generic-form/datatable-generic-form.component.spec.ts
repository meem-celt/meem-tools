import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DatatableGenericFormComponent } from './datatable-generic-form.component';

describe('DatatableGenericFormComponent', () => {
  let component: DatatableGenericFormComponent;
  let fixture: ComponentFixture<DatatableGenericFormComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DatatableGenericFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DatatableGenericFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
