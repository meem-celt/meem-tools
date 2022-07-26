import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DummyTabComponent } from './dummy-tab.component';

describe('DummyTabComponent', () => {
  let component: DummyTabComponent;
  let fixture: ComponentFixture<DummyTabComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DummyTabComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DummyTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
