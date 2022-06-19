import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TrainingNavComponent } from './training-nav.component';

describe('HomeComponent', () => {
  let component: TrainingNavComponent;
  let fixture: ComponentFixture<TrainingNavComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ TrainingNavComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrainingNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
