import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SimulationTargetingFormComponent } from './simulation-targeting-form.component';

describe('SimulationTargetingFormComponent', () => {
  let component: SimulationTargetingFormComponent;
  let fixture: ComponentFixture<SimulationTargetingFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SimulationTargetingFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SimulationTargetingFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
