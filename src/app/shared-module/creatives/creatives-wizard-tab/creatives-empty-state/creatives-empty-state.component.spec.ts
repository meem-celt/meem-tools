import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CreativesEmptyStateComponent } from './creatives-empty-state.component';

describe('CreativesEmptyStateComponent', () => {
  let component: CreativesEmptyStateComponent;
  let fixture: ComponentFixture<CreativesEmptyStateComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesEmptyStateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesEmptyStateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
