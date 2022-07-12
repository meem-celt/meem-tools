import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ChannelsCardComponent } from './channels-card.component';

describe('ChannelsCardComponent', () => {
  let component: ChannelsCardComponent;
  let fixture: ComponentFixture<ChannelsCardComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ChannelsCardComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChannelsCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
