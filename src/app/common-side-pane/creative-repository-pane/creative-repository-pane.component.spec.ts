import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreativeRepositoryPaneComponent } from './creative-repository-pane.component';

describe('CreativeRepositoryPaneComponent', () => {
  let component: CreativeRepositoryPaneComponent;
  let fixture: ComponentFixture<CreativeRepositoryPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativeRepositoryPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativeRepositoryPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
