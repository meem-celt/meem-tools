import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ReconHistoryComponent } from './recon-history.component';

describe('ReconHistoryComponent', () => {
  let component: ReconHistoryComponent;
  let fixture: ComponentFixture<ReconHistoryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ReconHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReconHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
