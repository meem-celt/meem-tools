import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { MetaDataGridComponent } from './meta-data-grid.component';

describe('LeadPaneComponent', () => {
  let component: MetaDataGridComponent;
  let fixture: ComponentFixture<MetaDataGridComponent>;

  beforeEach(waitForAsync(() => {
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
