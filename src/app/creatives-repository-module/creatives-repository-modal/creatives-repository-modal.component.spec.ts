import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreativesRepositoryModalComponent } from './creatives-repository-modal.component';

describe('CreativesRepositoryModalComponent', () => {
  let component: CreativesRepositoryModalComponent;
  let fixture: ComponentFixture<CreativesRepositoryModalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesRepositoryModalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesRepositoryModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
