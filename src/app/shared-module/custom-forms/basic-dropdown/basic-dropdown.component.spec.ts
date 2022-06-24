import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { BasicDropdownComponent } from './basic-dropdown.component';

describe('BasicDropdownComponent', () => {
  let component: BasicDropdownComponent;
  let fixture: ComponentFixture<BasicDropdownComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ BasicDropdownComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BasicDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
