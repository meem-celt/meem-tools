import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { OverallLoaderComponent } from './overall-loader.component';

describe('OverallLoaderComponent', () => {
  let component: OverallLoaderComponent;
  let fixture: ComponentFixture<OverallLoaderComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ OverallLoaderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OverallLoaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
