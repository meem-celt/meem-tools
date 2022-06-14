import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ProposalLineItemDetailComponent } from './proposal-line-item-detail.component';

describe('ProposalLineItemDetailComponent', () => {
  let component: ProposalLineItemDetailComponent;
  let fixture: ComponentFixture<ProposalLineItemDetailComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ProposalLineItemDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProposalLineItemDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
