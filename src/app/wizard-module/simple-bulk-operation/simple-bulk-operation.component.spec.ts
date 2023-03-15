import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SimpleBulkOperationComponent } from './simple-bulk-operation.component';

describe('SimpleBulkOperationComponent', () => {
  let component: SimpleBulkOperationComponent;
  let fixture: ComponentFixture<SimpleBulkOperationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SimpleBulkOperationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SimpleBulkOperationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
