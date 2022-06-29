import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CreativesFooterComponent } from './creatives-footer.component';

describe('CreativesFooterComponent', () => {
  let component: CreativesFooterComponent;
  let fixture: ComponentFixture<CreativesFooterComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesFooterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesFooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
