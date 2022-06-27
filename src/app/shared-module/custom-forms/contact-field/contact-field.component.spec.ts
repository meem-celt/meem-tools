import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ContactFieldComponent } from './contact-field.component';

describe('ContactFieldComponent', () => {
  let component: ContactFieldComponent;
  let fixture: ComponentFixture<ContactFieldComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ContactFieldComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
