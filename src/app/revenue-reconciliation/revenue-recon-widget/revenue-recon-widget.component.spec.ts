import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueReconWidget } from './revenue-recon-widget.component';

describe('MetadataComponent', () => {
  let component: RevenueReconWidget;
  let fixture: ComponentFixture<RevenueReconWidget>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueReconWidget ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueReconWidget);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
