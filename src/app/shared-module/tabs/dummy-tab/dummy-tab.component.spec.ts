import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DummyTabComponent } from './dummy-tab.component';

describe('DummyTabComponent', () => {
  let component: DummyTabComponent;
  let fixture: ComponentFixture<DummyTabComponent>;

  beforeEach(async(() => {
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
