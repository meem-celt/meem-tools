import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DoubleClickFieldComponent } from './double-click-field.component';

describe('DoubleClickFieldComponent', () => {
  let component: DoubleClickFieldComponent;
  let fixture: ComponentFixture<DoubleClickFieldComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DoubleClickFieldComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DoubleClickFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
