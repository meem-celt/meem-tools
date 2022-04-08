import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { LabelTooltipComponent } from './label-tooltip.component';

describe('LabelTooltipComponent', () => {
  let component: LabelTooltipComponent;
  let fixture: ComponentFixture<LabelTooltipComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ LabelTooltipComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LabelTooltipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
