import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreativesLinksComponent } from './creatives-links.component';

describe('CreativesLinksComponent', () => {
  let component: CreativesLinksComponent;
  let fixture: ComponentFixture<CreativesLinksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesLinksComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesLinksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
