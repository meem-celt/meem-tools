import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { SidePaneCommonComponent } from './side-pane-common.component';

describe('SidePaneCommonComponent', () => {
  let component: SidePaneCommonComponent;
  let fixture: ComponentFixture<SidePaneCommonComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SidePaneCommonComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SidePaneCommonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
