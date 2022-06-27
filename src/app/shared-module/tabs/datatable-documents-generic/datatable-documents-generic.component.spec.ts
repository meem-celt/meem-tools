import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DatatableDocumentsGenericComponent } from './datatable-documents-generic.component';

describe('DatatableDocumentsGenericComponent', () => {
  let component: DatatableDocumentsGenericComponent;
  let fixture: ComponentFixture<DatatableDocumentsGenericComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DatatableDocumentsGenericComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DatatableDocumentsGenericComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
