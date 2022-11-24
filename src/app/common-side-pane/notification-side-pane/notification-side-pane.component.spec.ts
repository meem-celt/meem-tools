import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationSidePaneComponent } from './notification-side-pane.component';

describe('NotificationSidePaneComponent', () => {
  let component: NotificationSidePaneComponent;
  let fixture: ComponentFixture<NotificationSidePaneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NotificationSidePaneComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotificationSidePaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
