import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RateCardTreeComponent } from './rate-card-tree.component';

describe('RateCardTreeComponent', () => {
  let component: RateCardTreeComponent;
  let fixture: ComponentFixture<RateCardTreeComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RateCardTreeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RateCardTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
