import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { BulkCardComponent } from './card.component';

describe('BulkCardComponent', () => {
  let component: BulkCardComponent;
  let fixture: ComponentFixture<BulkCardComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ BulkCardComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
