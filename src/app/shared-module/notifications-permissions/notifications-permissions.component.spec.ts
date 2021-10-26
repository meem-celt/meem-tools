import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationsPermissionsComponent } from './notifications-permissions.component';

describe('NotificationsPermissionsComponent', () => {
  let component: NotificationsPermissionsComponent;
  let fixture: ComponentFixture<NotificationsPermissionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NotificationsPermissionsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NotificationsPermissionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
