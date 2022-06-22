import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TrackerPartComponent } from './tracker-part.component';

describe('TrackerPartComponent', () => {
  let component: TrackerPartComponent;
  let fixture: ComponentFixture<TrackerPartComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ TrackerPartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrackerPartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
