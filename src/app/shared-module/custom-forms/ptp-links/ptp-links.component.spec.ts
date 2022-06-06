import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PtpLinksComponent } from './ptp-links.component';

describe('PtpLinksComponent', () => {
  let component: PtpLinksComponent;
  let fixture: ComponentFixture<PtpLinksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PtpLinksComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PtpLinksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
