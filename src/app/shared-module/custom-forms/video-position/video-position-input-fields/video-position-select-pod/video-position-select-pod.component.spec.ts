import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VideoPositionSelectPodComponent } from './video-position-select-pod.component';

describe('VideoPositionSelectPodComponent', () => {
  let component: VideoPositionSelectPodComponent;
  let fixture: ComponentFixture<VideoPositionSelectPodComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VideoPositionSelectPodComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VideoPositionSelectPodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
