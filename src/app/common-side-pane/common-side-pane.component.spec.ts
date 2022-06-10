import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonSidePaneComponent } from './common-side-pane.component';

describe('CommonSidePaneComponent', () => {
  let component: CommonSidePaneComponent;
  let fixture: ComponentFixture<CommonSidePaneComponent>;

  beforeEach(async(() => {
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
