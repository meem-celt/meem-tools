import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RateMatrixModalComponent } from './rate-matrix-modal.component';

describe('RateMatrixModalComponent', () => {
  let component: RateMatrixModalComponent;
  let fixture: ComponentFixture<RateMatrixModalComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RateMatrixModalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RateMatrixModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
