import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { AdvertiserDetailComponent } from './advertiser-detail.component';

describe('AdvertiserDetailComponent', () => {
  let component: AdvertiserDetailComponent;
  let fixture: ComponentFixture<AdvertiserDetailComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ AdvertiserDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdvertiserDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
