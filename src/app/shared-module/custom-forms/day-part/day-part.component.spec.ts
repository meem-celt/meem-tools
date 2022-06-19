import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DayPartComponent } from './day-part.component';

describe('DayPartComponent', () => {
  let component: DayPartComponent;
  let fixture: ComponentFixture<DayPartComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DayPartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DayPartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
