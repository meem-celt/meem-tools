import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SingleEntityCommonFormComponent } from './single-entity-common-form.component';

describe('SingleEntityCommonFormComponent', () => {
  let component: SingleEntityCommonFormComponent;
  let fixture: ComponentFixture<SingleEntityCommonFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SingleEntityCommonFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SingleEntityCommonFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
