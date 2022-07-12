import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CommonSidePaneComponent } from './common-side-pane.component';

describe('CommonSidePaneComponent', () => {
  let component: CommonSidePaneComponent;
  let fixture: ComponentFixture<CommonSidePaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CommonSidePaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CommonSidePaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
