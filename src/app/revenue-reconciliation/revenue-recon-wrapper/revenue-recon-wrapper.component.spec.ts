import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueReconWrapperComponent } from './revenue-recon-wrapper.component';

describe('RevenueReconWrapperComponent', () => {
  let component: RevenueReconWrapperComponent;
  let fixture: ComponentFixture<RevenueReconWrapperComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueReconWrapperComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueReconWrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
