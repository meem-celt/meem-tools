import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProgressChipsComponent } from './progress-chips.component';

describe('ProgressChipsComponent', () => {
  let component: ProgressChipsComponent;
  let fixture: ComponentFixture<ProgressChipsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProgressChipsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProgressChipsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
