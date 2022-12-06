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
    it ('should set data variables on ngOnChanges', () => {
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

  describe('ngOnChanges', () => {
    it ('should set default value to heading variable on ngOnChanges', () => {
      const testData = {
        'accordions': [{
          'heading': "Accordion 1",
          'description': "Desc 1"
        }]
      }
      const changesObj: SimpleChanges = {
        data: new SimpleChange(null, testData, true),
      };
      component.ngOnChanges(changesObj);
      expect(component.heading).toEqual("Understanding Terminology");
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

  describe('toggleChevron', () => {
    it ('should set the variable isAccordionOpen[0] to true', () => {
      component.toggleChevron(true, 0);
      expect(component.isAccordionOpen[0]).toBe(true);
    })
  })

  describe('onSearch', () => {
    it ('search should return one value', () => {
      component.accordionArrayBackup = [{
          'heading': "Accordion 1",
          'description': "Desc 1"
        }]
      component.searchValue = "Desc 1";
      component.onSearch();
      expect(component.accordionArray).toEqual([{
        'heading': "Accordion 1",
        'description': "Desc 1"
      }]);
    })
  })

  describe('onSearch', () => {
    it ('search should return no value', () => {
      component.accordionArrayBackup = [{
          'heading': "Accordion 1",
          'description': "Desc 1"
        }]
      component.searchValue = "Description";
      component.onSearch();
      expect(component.accordionArray).toEqual([]);
    })
  })
});