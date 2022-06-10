import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { LineItemDocumentsComponent } from './line-item-documents.component';

describe('LineItemDocumentsComponent', () => {
  let component: LineItemDocumentsComponent;
  let fixture: ComponentFixture<LineItemDocumentsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ LineItemDocumentsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LineItemDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
