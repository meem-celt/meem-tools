import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueDrilldownSummaryComponent } from './revenue-drilldown-summary.component';

describe('RevenueDrilldownSummaryComponent', () => {
  let component: RevenueDrilldownSummaryComponent;
  let fixture: ComponentFixture<RevenueDrilldownSummaryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueDrilldownSummaryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueDrilldownSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
