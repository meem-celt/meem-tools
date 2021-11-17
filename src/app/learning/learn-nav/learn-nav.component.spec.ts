import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LearnNavComponent } from './learn-nav.component';

describe('HomeComponent', () => {
  let component: LearnNavComponent;
  let fixture: ComponentFixture<LearnNavComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LearnNavComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LearnNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
