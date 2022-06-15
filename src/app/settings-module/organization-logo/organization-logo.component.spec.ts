import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { OrganizationLogoComponent } from './organization-logo.component';

describe('OrganizationLogoComponent', () => {
  let component: OrganizationLogoComponent;
  let fixture: ComponentFixture<OrganizationLogoComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ OrganizationLogoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OrganizationLogoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
