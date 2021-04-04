import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DatatableDocumentsComponent } from './datatable-documents.component';

describe('DatatableDocumentsComponent', () => {
  let component: DatatableDocumentsComponent;
  let fixture: ComponentFixture<DatatableDocumentsComponent>;

  beforeEach(async(() => {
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
