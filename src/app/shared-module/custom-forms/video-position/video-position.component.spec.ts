import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VideoPositionComponent } from './video-position.component';

describe('VideoPositionComponent', () => {
  let component: VideoPositionComponent;
  let fixture: ComponentFixture<VideoPositionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VideoPositionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VideoPositionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
