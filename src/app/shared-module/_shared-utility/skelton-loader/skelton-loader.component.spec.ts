import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { SkeltonLoaderComponent } from './skelton-loader.component';

describe('SkeltonLoaderComponent', () => {
  let component: SkeltonLoaderComponent;
  let fixture: ComponentFixture<SkeltonLoaderComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SkeltonLoaderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SkeltonLoaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
