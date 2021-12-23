import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreativesSearchComponent } from './creatives-search.component';

describe('CreativesSearchComponent', () => {
  let component: CreativesSearchComponent;
  let fixture: ComponentFixture<CreativesSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
