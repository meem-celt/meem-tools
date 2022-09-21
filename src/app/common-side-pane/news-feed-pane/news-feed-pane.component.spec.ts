import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { NewsFeedPaneComponent } from './news-feed-pane.component';

describe('NewsFeedPaneComponent', () => {
  let component: NewsFeedPaneComponent;
  let fixture: ComponentFixture<NewsFeedPaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ NewsFeedPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewsFeedPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
