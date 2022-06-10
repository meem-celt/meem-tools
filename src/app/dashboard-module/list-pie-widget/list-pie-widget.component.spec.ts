import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ListPieWidgetComponent } from './list-pie-widget.component';

describe('ListPieWidgetComponent', () => {
  let component: ListPieWidgetComponent;
  let fixture: ComponentFixture<ListPieWidgetComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListPieWidgetComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListPieWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
