import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueReconComponent } from './revenue-recon.component';

describe('RevenueReconComponent', () => {
  let component: RevenueReconComponent;
  let fixture: ComponentFixture<RevenueReconComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueReconComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueReconComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
