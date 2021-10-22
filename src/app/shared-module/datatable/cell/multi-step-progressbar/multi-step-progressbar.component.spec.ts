import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiStepProgressbarComponent } from './multi-step-progressbar.component';

describe('MultiStepProgressbarComponent', () => {
  let component: MultiStepProgressbarComponent;
  let fixture: ComponentFixture<MultiStepProgressbarComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MultiStepProgressbarComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiStepProgressbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
