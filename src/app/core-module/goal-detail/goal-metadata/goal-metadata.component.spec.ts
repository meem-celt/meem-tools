import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GoalMetadataComponent } from './goal-metadata.component';

describe('GoalMetadataComponent', () => {
  let component: GoalMetadataComponent;
  let fixture: ComponentFixture<GoalMetadataComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GoalMetadataComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GoalMetadataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
