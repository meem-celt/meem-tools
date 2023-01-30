import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ElementRef } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormControl, NgControl, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { AppConfig } from 'src/app/app.config';
import { MockElementRef } from 'src/app/_mocks/mock-element-ref';
import { FormatNumberCommasPipe } from 'src/app/_pipes/formatNumberCommas/format-number-commas.pipe';
import { FormatTimePipe } from 'src/app/_pipes/formatTime/format-time.pipe';
import { CacheService } from 'src/app/_services/cache.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { HttpClientService } from 'src/app/_services/http-client.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { FormatNumberCommasDirective } from './format-number-commas.directive';

describe('FormatNumberCommasDirective', () => {
  let component: FormatNumberCommasDirective;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FormatNumberCommasDirective],
      imports: [
        ReactiveFormsModule,
        RouterTestingModule,
        HttpClientTestingModule
      ],
      providers: [
        FormatNumberCommasDirective,
        { provide: ElementRef, useClass: MockElementRef },
        ClientNameConventionService,
        FormatNumberCommasPipe,
        NgControl,
        HttpClientService,
        CacheService,
        AppConfig,
        DataShareService,
        PageComponentActionsService,
        PrefrencesService,
        FormatTimePipe
      ]
    })
    component = TestBed.inject(FormatNumberCommasDirective);

  });

  it('should create an instance', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it ('should set all variables correctly', fakeAsync(() => {
      component.elementRef.nativeElement = { 'value': '10000' };
      component.commaConfig = {
        type: 'number'
      };
      component.ngOnChanges({
        formatNumberCommas: {
          currentValue: 10000,
          previousValue: undefined,
          firstChange: true,
          isFirstChange: () => true
        }
      });
      expect(component.elementRef.nativeElement.value).toBe('10,000');
    }));
  });

  describe('getCommaRemovedNumber', () => {
    it('should return the number with no commas', () => {
      component.commaConfig = {
        'type': 'number',
      }
      const value = component.getCommaRemovedNumber('234,543,678');
      expect(value).toEqual("234543678");
    })

    it('should return the same number', () => {
      const value = component.getCommaRemovedNumber('234,543,678');
      expect(value).toEqual("234,543,678");
    })

  })

  describe('setCommaInNumber', () => {
    it('should return a number with commas', () => {
      component.commaConfig = {
        'type': 'number',
      }
      const value = component.setCommaInNumber("765432986");
      expect(value).toEqual("765,432,986");
    })

    it('should return the same number', () => {
      component.commaConfig = {
        'type': 'number',
        'disableCommaSeparation': true
      }
      const value = component.setCommaInNumber("765432986");
      expect(value).toEqual("765432986")
    })
  })

  describe('onFocus', () => {
    it('should remove comma from elementRef value', () => {
      component.elementRef.nativeElement = { 'value': "765,432,986" }
      component.commaConfig = {
        'type': 'number'
      }
      component.onFocus({});
      expect(component.elementRef.nativeElement.value).toEqual("765432986")
    })
  })

  describe('onFocusout', () => {
    it('should add comma to elementRef value', () => {
      component.elementRef.nativeElement = { 'value': "765432986" }
      component.commaConfig = {
        'type': 'number'
      }
      component.onFocusout({});
      expect(component.elementRef.nativeElement.value).toEqual("765,432,986")
    })
  })

  describe('onkeyPress', () => {
    it('should call preventDefault when non numeric value is entered', () => {
      component.commaConfig = {
        'type': 'number'
      }
      const event = new KeyboardEvent("keypress", {
        "key": "g"
      });
      const preventDefaultSpy = spyOn(event, 'preventDefault')
      component.onkeyPress(event);
      expect(preventDefaultSpy).toHaveBeenCalled();
    })
  })
});