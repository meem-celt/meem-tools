import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SingleEntityBasicDetailFormComponent } from './single-entity-basic-detail-form.component';

describe('SingleEntityBasicDetailFormComponent', () => {
  let component: SingleEntityBasicDetailFormComponent;
  let fixture: ComponentFixture<SingleEntityBasicDetailFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SingleEntityBasicDetailFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SingleEntityBasicDetailFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
