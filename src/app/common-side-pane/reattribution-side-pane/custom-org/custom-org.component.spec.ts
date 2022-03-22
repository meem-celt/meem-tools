import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomOrgComponent } from './custom-org.component';

describe('CustomOrgComponent', () => {
  let component: CustomOrgComponent;
  let fixture: ComponentFixture<CustomOrgComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CustomOrgComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomOrgComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
