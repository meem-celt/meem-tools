import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueReconInfoComponent } from './revenue-recon-info.component';

describe('RevenueReconInfoComponent', () => {
  let component: RevenueReconInfoComponent;
  let fixture: ComponentFixture<RevenueReconInfoComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueReconInfoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueReconInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
