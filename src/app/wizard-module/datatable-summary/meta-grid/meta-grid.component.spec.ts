import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MetaGridComponent } from './meta-grid.component';

describe('MetaGridComponent', () => {
  let component: MetaGridComponent;
  let fixture: ComponentFixture<MetaGridComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MetaGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MetaGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
