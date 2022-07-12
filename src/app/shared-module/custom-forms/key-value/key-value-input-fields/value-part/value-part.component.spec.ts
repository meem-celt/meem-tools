import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ValuePartComponent } from './value-part.component';

describe('ValuePartComponent', () => {
  let component: ValuePartComponent;
  let fixture: ComponentFixture<ValuePartComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ValuePartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ValuePartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
