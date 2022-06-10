import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { KeyValueInputFieldsComponent } from './key-value-input-fields.component';

describe('KeyValueInputFieldsComponent', () => {
  let component: KeyValueInputFieldsComponent;
  let fixture: ComponentFixture<KeyValueInputFieldsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ KeyValueInputFieldsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(KeyValueInputFieldsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
