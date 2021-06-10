import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PopulateMetadataModalComponent } from './populate-metadata-modal.component';

describe('PopulateMetadataModalComponent', () => {
  let component: PopulateMetadataModalComponent;
  let fixture: ComponentFixture<PopulateMetadataModalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PopulateMetadataModalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PopulateMetadataModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
