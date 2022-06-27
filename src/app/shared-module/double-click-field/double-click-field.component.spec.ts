import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DoubleClickFieldComponent } from './double-click-field.component';

describe('DoubleClickFieldComponent', () => {
  let component: DoubleClickFieldComponent;
  let fixture: ComponentFixture<DoubleClickFieldComponent>;

  beforeEach(waitForAsync(() => {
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
