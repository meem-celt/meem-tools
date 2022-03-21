import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreativesRepositoryPreviewComponent } from './creatives-repository-preview.component';

describe('CreativesRepositoryPreviewComponent', () => {
  let component: CreativesRepositoryPreviewComponent;
  let fixture: ComponentFixture<CreativesRepositoryPreviewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesRepositoryPreviewComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesRepositoryPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
