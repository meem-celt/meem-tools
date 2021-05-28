import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganizationLogoComponent } from './organization-logo.component';

describe('OrganizationLogoComponent', () => {
  let component: OrganizationLogoComponent;
  let fixture: ComponentFixture<OrganizationLogoComponent>;

  beforeEach(async(() => {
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
