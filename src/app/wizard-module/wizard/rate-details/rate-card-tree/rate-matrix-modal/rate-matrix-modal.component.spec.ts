import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RateMatrixModalComponent } from './rate-matrix-modal.component';

describe('RateMatrixModalComponent', () => {
  let component: RateMatrixModalComponent;
  let fixture: ComponentFixture<RateMatrixModalComponent>;

  beforeEach(async(() => {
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
