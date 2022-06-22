import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ChangeProfileModalComponent } from './change-profile-modal.component';

describe('ChangeProfileModalComponent', () => {
  let component: ChangeProfileModalComponent;
  let fixture: ComponentFixture<ChangeProfileModalComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ChangeProfileModalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChangeProfileModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
