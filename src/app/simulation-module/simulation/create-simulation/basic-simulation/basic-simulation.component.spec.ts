import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BasicSimulationComponent } from './basic-simulation.component';

describe('BasicSimulationComponent', () => {
  let component: BasicSimulationComponent;
  let fixture: ComponentFixture<BasicSimulationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BasicSimulationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BasicSimulationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
