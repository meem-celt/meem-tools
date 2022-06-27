import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReattributionComponent } from './reattribution.component';

describe('ReattributionComponent', () => {
  let component: ReattributionComponent;
  let fixture: ComponentFixture<ReattributionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReattributionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReattributionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
