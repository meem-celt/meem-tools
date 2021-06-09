import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatedTodayWidgetComponent } from './created-today-widget.component';

describe('CreatedTodayWidgetComponent', () => {
  let component: CreatedTodayWidgetComponent;
  let fixture: ComponentFixture<CreatedTodayWidgetComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreatedTodayWidgetComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreatedTodayWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
