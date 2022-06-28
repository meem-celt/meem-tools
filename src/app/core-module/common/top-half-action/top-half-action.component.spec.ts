import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TopHalfActionComponent } from './top-half-action.component';

describe('TopHalfActionComponent', () => {
  let component: TopHalfActionComponent;
  let fixture: ComponentFixture<TopHalfActionComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ TopHalfActionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TopHalfActionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
