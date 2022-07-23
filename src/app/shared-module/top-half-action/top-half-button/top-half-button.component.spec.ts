import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TopHalfButtonComponent } from './top-half-button.component';

describe('TopHalfButtonComponent', () => {
  let component: TopHalfButtonComponent;
  let fixture: ComponentFixture<TopHalfButtonComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ TopHalfButtonComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TopHalfButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
