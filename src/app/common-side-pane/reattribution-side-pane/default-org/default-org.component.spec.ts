import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DefaultOrgComponent } from './default-org.component';

describe('DefaultOrgComponent', () => {
  let component: DefaultOrgComponent;
  let fixture: ComponentFixture<DefaultOrgComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DefaultOrgComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DefaultOrgComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
