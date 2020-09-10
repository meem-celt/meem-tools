import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReconHistoryComponent } from './recon-history.component';

describe('ReconHistoryComponent', () => {
  let component: ReconHistoryComponent;
  let fixture: ComponentFixture<ReconHistoryComponent>;

  beforeEach(async(() => {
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
