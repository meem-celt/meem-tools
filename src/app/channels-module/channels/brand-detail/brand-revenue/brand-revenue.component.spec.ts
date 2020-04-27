import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BrandRevenueComponent } from './brand-revenue.component';

describe('BrandRevenueComponent', () => {
  let component: BrandRevenueComponent;
  let fixture: ComponentFixture<BrandRevenueComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BrandRevenueComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BrandRevenueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
