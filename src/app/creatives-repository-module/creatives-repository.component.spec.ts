import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreativesRepositoryComponent } from './creatives-repository.component';

describe('CreativesRepoComponent', () => {
  let component: CreativesRepositoryComponent;
  let fixture: ComponentFixture<CreativesRepositoryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesRepositoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesRepositoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
