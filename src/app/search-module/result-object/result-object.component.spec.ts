import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultObjectComponent } from './result-object.component';

describe('ResultObjectComponent', () => {
  let component: ResultObjectComponent;
  let fixture: ComponentFixture<ResultObjectComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ResultObjectComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultObjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
