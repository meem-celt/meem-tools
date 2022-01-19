import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SimulationTargetingComponent } from './simulation-targeting.component';

describe('SimulationTargetingComponent', () => {
  let component: SimulationTargetingComponent;
  let fixture: ComponentFixture<SimulationTargetingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SimulationTargetingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SimulationTargetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
