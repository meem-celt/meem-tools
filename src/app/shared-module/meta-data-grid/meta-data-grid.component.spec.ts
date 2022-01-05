import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MetaDataGridComponent } from './meta-data-grid.component';

describe('LeadPaneComponent', () => {
  let component: MetaDataGridComponent;
  let fixture: ComponentFixture<MetaDataGridComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MetaDataGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MetaDataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
