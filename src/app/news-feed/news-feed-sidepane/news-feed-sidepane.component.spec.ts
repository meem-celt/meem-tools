import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewsFeedSidepaneComponent } from './news-feed-sidepane.component';

describe('NewsFeedSidepaneComponent', () => {
  let component: NewsFeedSidepaneComponent;
  let fixture: ComponentFixture<NewsFeedSidepaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NewsFeedSidepaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewsFeedSidepaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
