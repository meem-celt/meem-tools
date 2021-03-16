import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonTextFormatComponent } from './common-text-format.component';

describe('CommonTextFormatComponent', () => {
  let component: CommonTextFormatComponent;
  let fixture: ComponentFixture<CommonTextFormatComponent>;

  beforeEach(async(() => {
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
