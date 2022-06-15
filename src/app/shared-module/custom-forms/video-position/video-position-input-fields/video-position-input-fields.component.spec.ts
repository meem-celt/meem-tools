import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { VideoPositionInputFieldsComponent } from './video-position-input-fields.component';

describe('VideoPositionInputFieldsComponent', () => {
  let component: VideoPositionInputFieldsComponent;
  let fixture: ComponentFixture<VideoPositionInputFieldsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ VideoPositionInputFieldsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VideoPositionInputFieldsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
