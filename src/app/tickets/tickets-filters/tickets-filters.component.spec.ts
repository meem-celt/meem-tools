import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketsFiltersComponent } from './tickets-filters.component';

describe('TicketsFiltersComponent', () => {
  let component: TicketsFiltersComponent;
  let fixture: ComponentFixture<TicketsFiltersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TicketsFiltersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TicketsFiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
