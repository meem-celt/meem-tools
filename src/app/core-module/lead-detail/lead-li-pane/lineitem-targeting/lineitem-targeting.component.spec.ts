import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LineitemTargetingComponent } from './lineitem-targeting.component';

describe('LineitemTargetingComponent', () => {
  let component: LineitemTargetingComponent;
  let fixture: ComponentFixture<LineitemTargetingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LineitemTargetingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LineitemTargetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
