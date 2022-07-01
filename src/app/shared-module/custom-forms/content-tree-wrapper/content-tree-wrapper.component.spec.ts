import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ContentTreeWrapperComponent } from './content-tree-wrapper.component';

describe('ContentTreeWrapperComponent', () => {
  let component: ContentTreeWrapperComponent;
  let fixture: ComponentFixture<ContentTreeWrapperComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ContentTreeWrapperComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentTreeWrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
