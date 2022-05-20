import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { SingleEntityTargetingComponent } from './single-entity-targeting.component';

describe('SingleEntityTargetingComponent', () => {
  let component: SingleEntityTargetingComponent;
  let fixture: ComponentFixture<SingleEntityTargetingComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SingleEntityTargetingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SingleEntityTargetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
