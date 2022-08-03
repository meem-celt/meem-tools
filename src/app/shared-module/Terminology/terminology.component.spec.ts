import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TerminologyComponent } from './terminology.component';

describe('TerminologyComponent', () => {
  let component: TerminologyComponent;
  let fixture: ComponentFixture<TerminologyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TerminologyComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TerminologyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it ('should set data variables in ngOnChanges', () => {
      const testData = {
        'heading': "Test Heading",
        'accordions': [{
          'heading': "Accordion 1",
          'description': "Desc 1"
        }]
      }
      const changesObj: SimpleChanges = {
        data: new SimpleChange(null, testData, true),
      };
      component.ngOnChanges(changesObj);
      expect(component.heading).toBe("Test Heading");
      expect(component.accordionArray).toEqual([{
        'heading': "Accordion 1",
        'description': "Desc 1"
      }]);
      expect(component.accordionArrayBackup).toEqual([{
        'heading': "Accordion 1",
        'description': "Desc 1"
      }]);
    })
  })

  describe('onTerminologyIconClick', () => {
    it ('should set the position variables and show the accordion section', () => {
      const event = {
        'x': 600,
        'y': 200
      }
      const oldShowTerminologyDetails = component.showTerminologyDetails;
      component.onTerminologyIconClick(event);
      expect(component.left).toBe(event.x - 382);
      expect(component.top).toBe(event.y + 15);
      expect(component.showTerminologyDetails).toBe(!oldShowTerminologyDetails);
    })
  })

  describe('toggleChevron', () => {
    it ('should set the variable isAccordionOpen[0] to true', () => {
      component.toggleChevron(true, 0);
      expect(component.isAccordionOpen[0]).toBe(true);
    })
  })
});