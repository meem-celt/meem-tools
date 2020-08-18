import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DateTogglerComponent } from './date-toggler.component';

describe('DateTogglerComponent', () => {
  let component: DateTogglerComponent;
  let fixture: ComponentFixture<DateTogglerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DateTogglerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DateTogglerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
