import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ShareWithComponent } from './share-with.component';

describe('ShareWithComponent', () => {
  let component: ShareWithComponent;
  let fixture: ComponentFixture<ShareWithComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ShareWithComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ShareWithComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
