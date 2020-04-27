import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BrandRevenueGraphComponent } from './brand-revenue-graph.component';

describe('BrandRevenueGraphComponent', () => {
  let component: BrandRevenueGraphComponent;
  let fixture: ComponentFixture<BrandRevenueGraphComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BrandRevenueGraphComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BrandRevenueGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
