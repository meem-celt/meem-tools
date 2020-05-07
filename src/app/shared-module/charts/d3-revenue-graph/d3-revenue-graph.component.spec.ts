import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { D3RevenueGraphComponent } from './d3-revenue-graph.component';

describe('D3RevenueGraphComponent', () => {
  let component: D3RevenueGraphComponent;
  let fixture: ComponentFixture<D3RevenueGraphComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ D3RevenueGraphComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(D3RevenueGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
