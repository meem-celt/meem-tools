import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CreativesPreviewComponent } from './creatives-preview.component';

describe('CreativesPreviewComponent', () => {
  let component: CreativesPreviewComponent;
  let fixture: ComponentFixture<CreativesPreviewComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesPreviewComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
