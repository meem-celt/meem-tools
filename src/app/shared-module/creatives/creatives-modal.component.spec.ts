import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CreativesModalComponent } from './creatives-modal.component';

describe('CreativesModalComponent', () => {
  let component: CreativesModalComponent;
  let fixture: ComponentFixture<CreativesModalComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesModalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
