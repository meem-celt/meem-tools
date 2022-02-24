import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreativesRepositoryDetailComponent } from './creatives-repository-detail.component';

describe('CreativesRepositoryDetailComponent', () => {
  let component: CreativesRepositoryDetailComponent;
  let fixture: ComponentFixture<CreativesRepositoryDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesRepositoryDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesRepositoryDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
