import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CommonTextFormatComponent } from './common-text-format.component';

describe('CommonTextFormatComponent', () => {
  let component: CommonTextFormatComponent;
  let fixture: ComponentFixture<CommonTextFormatComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CommonTextFormatComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CommonTextFormatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
