import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DatatableDocumentsComponent } from './datatable-documents.component';

describe('DatatableDocumentsComponent', () => {
  let component: DatatableDocumentsComponent;
  let fixture: ComponentFixture<DatatableDocumentsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DatatableDocumentsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DatatableDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
