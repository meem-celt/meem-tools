import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { KeyPartComponent } from './key-part.component';

describe('KeyPartComponent', () => {
  let component: KeyPartComponent;
  let fixture: ComponentFixture<KeyPartComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ KeyPartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(KeyPartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
