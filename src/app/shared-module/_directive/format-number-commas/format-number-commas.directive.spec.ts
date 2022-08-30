import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ElementRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgControl, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { FormatNumberCommasPipe } from 'src/app/_pipes/formatNumberCommas/format-number-commas.pipe';
import { FormatNumberCommasDirective } from './format-number-commas.directive';

describe('FormatNumberCommasDirective', () => {
  let component: FormatNumberCommasDirective;
  let fixture: ComponentFixture<FormatNumberCommasDirective>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FormatNumberCommasDirective],
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        ReactiveFormsModule,
      ],
      providers: [
        ElementRef,
        FormatNumberCommasDirective,
        FormatNumberCommasPipe,
        NgControl
      ]
    })
      .compileComponents();
    component = TestBed.inject(FormatNumberCommasDirective);

    fixture = TestBed.createComponent(FormatNumberCommasDirective);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create an instance', () => {
    expect(component).toBeTruthy();
  });

  describe('getCommaRemovedNumber', () => {
    it('should return a number with no commas', () => {
      const value = component.getCommaRemovedNumber('234,543,678');
      expect(value).toEqual("234543678");
    })
  })

  describe('setCommaInNumber', () => {
    it('should return a number with commas', () => {
      component.commaConfig = {
        'type': 'number',
      }
      const value = component.setCommaInNumber(765432986);
      expect(value).toEqual("765,432,986");
    })
  })

  describe('setCommaInNumber', () => {
    it('should return the same number', () => {
      component.commaConfig = {
        'type': 'number',
        'disableCommaSeparation': true
      }
      const value = component.setCommaInNumber(765432986);
      expect(value).toEqual("765432986")
    })
  })
  
});