import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TopHalfButtonComponent } from './top-half-button.component';

describe('TopHalfButtonComponent', () => {
  let component: TopHalfButtonComponent;
  let fixture: ComponentFixture<TopHalfButtonComponent>;

  beforeEach(async(() => {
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
