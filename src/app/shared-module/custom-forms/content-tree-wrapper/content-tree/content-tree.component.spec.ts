import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ContentTreeComponent } from './content-tree.component';

describe('ContentTreeComponent', () => {
  let component: ContentTreeComponent;
  let fixture: ComponentFixture<ContentTreeComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ContentTreeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
