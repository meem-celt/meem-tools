import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileIngestionSystemComponent } from './file-ingestion-system.component';

describe('FileIngestionSystemComponent', () => {
  let component: FileIngestionSystemComponent;
  let fixture: ComponentFixture<FileIngestionSystemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FileIngestionSystemComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FileIngestionSystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
