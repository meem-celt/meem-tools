import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuperWidgetComponent } from './super-widget.component';

describe('SuperWidgetComponent', () => {
  let component: SuperWidgetComponent;
  let fixture: ComponentFixture<SuperWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SuperWidgetComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuperWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
