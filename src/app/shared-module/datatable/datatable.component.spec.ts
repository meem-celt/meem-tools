import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CommonDatatableComponent } from './datatable.component';

describe('DatatableComponent', () => {
  let component: CommonDatatableComponent;
  let fixture: ComponentFixture<CommonDatatableComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CommonDatatableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CommonDatatableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
