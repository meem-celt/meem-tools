import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { SelectTimeZoneComponent } from './select-time-zone.component';

describe('SelectTimeZoneComponent', () => {
  let component: SelectTimeZoneComponent;
  let fixture: ComponentFixture<SelectTimeZoneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SelectTimeZoneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectTimeZoneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
