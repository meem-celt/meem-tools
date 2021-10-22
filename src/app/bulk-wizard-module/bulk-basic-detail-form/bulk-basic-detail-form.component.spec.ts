import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BasicDetailFormComponent } from './bulk-basic-detail-form.component';

describe('BasicDetailFormComponent', () => {
  let component: BasicDetailFormComponent;
  let fixture: ComponentFixture<BasicDetailFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BasicDetailFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BasicDetailFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
