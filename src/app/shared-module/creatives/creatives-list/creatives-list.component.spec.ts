import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreativesListComponent } from './creatives-list.component';

describe('CreativesListComponent', () => {
  let component: CreativesListComponent;
  let fixture: ComponentFixture<CreativesListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
