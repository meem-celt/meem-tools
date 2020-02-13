import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LineItemTargetingComponent } from './line-item-targeting.component';

describe('LineItemTargetingComponent', () => {
  let component: LineItemTargetingComponent;
  let fixture: ComponentFixture<LineItemTargetingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LineItemTargetingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LineItemTargetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
