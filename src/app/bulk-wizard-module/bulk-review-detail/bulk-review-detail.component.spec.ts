import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkReviewDetailFormComponent } from './bulk-review-detail.component';

describe('BulkReviewDetailFormComponent', () => {
  let component: BulkReviewDetailFormComponent;
  let fixture: ComponentFixture<BulkReviewDetailFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BulkReviewDetailFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkReviewDetailFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
