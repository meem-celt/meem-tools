import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { KeyValueInputFieldsComponent } from './key-value-input-fields.component';

describe('KeyValueInputFieldsComponent', () => {
  let component: KeyValueInputFieldsComponent;
  let fixture: ComponentFixture<KeyValueInputFieldsComponent>;

  beforeEach(async(() => {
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
