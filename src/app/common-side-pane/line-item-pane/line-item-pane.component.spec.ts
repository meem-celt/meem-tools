import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { LineItemPaneComponent } from './line-item-pane.component';

describe('LineItemPaneComponent', () => {
  let component: LineItemPaneComponent;
  let fixture: ComponentFixture<LineItemPaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ LineItemPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LineItemPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
