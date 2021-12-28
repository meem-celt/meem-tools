import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreativesFooterComponent } from './creatives-footer.component';

describe('CreativesFooterComponent', () => {
  let component: CreativesFooterComponent;
  let fixture: ComponentFixture<CreativesFooterComponent>;

  beforeEach(async(() => {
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
