import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ActionItemPaneComponent } from './action-item-pane.component';

describe('ActionItemPaneComponent', () => {
  let component: ActionItemPaneComponent;
  let fixture: ComponentFixture<ActionItemPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ActionItemPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ActionItemPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
