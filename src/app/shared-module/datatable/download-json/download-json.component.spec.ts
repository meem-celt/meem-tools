import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DownloadJSONComponent } from './download-json.component';

describe('DownloadJSONComponent', () => {
  let component: DownloadJSONComponent;
  let fixture: ComponentFixture<DownloadJSONComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DownloadJSONComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DownloadJSONComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
