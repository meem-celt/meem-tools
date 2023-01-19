/* Testing Modules */

import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';

/* Imports */
import { TextBoxComponent } from './text-box.component';
import { ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { HttpClientService } from 'src/app/_services/http-client.service';
import { CacheService } from 'src/app/_services/cache.service';
import { AppConfig } from 'src/app/app.config';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { FormatTimePipe } from 'src/app/_pipes/formatTime/format-time.pipe';
import { FormsModule, ReactiveFormsModule, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { AsyncPipe, CommonModule } from '@angular/common';
import { FieldControlService } from '../_service/field-control.service';
import { RouterModule } from '@angular/router';
import { TreeModule } from '@circlon/angular-tree-component';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { ChartistModule } from 'ng-chartist';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { NgxFileDropModule } from 'ngx-file-drop';
import { ImageCropperModule } from 'ngx-image-cropper';

/* Services */


fdescribe('TextBoxComponent', () => {
  let component: TextBoxComponent;
  let fixture: ComponentFixture<TextBoxComponent>
  let fb: FieldControlService;
  let apiService;
  let fieldConfig = {
    "id": 886,
    "key": "name",
    "showLabel": true,
    "label": "Goal Name",
    "required": true,
    "order": 1,
    "orderingNumber": 5,
    "controlType": "textbox",
    "placeHolder": "Enter Goal Name",
    "url": "core/goal/?fields=id,name&&start=0&name=",
    "queryOperator": "",
    "metaData": {
      "name": "goal",
      "error": "Goal Already Exists",
      "checkForExistingValue": true
    },
    "disabled": false,
    "showIsOptional": false,
    "showIsRequired": true,
    "errorLabel": "",
    "minLength": 0,
    "maxLength": 0,
    "regex": "",
    "isDisabledOnUpdate": false,
  }
  beforeEach(fakeAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        ReactiveFormsModule,
        FormsModule,
        CommonModule,
        CommonModule,
        NgxDatatableModule,
        ReactiveFormsModule,
        NgxFileDropModule,
        NgxDocViewerModule,
        ImageCropperModule,
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        FormsModule,
        TreeModule,
        BsDropdownModule.forRoot(),
        TimepickerModule.forRoot(),
        RouterModule,
        TooltipModule.forRoot(),
        AccordionModule.forRoot(),
        ChartistModule
      ],
      declarations: [
        TextBoxComponent
      ],
      providers: [
        ChangeDetectorRef,
        ApiService,
        DataShareService,
        UtilsService,
        HttpClientService,
        CacheService,
        AppConfig,
        ClientNameConventionService,
        PageComponentActionsService,
        PrefrencesService,
        FormatTimePipe,
        AsyncPipe,
        FieldControlService,
        PrefrencesService
      ]
    })
    fixture = TestBed.createComponent(TextBoxComponent);
    component = fixture.componentInstance;
    fb = TestBed.inject(FieldControlService);
    apiService = TestBed.inject(ApiService);
    component.fields = fieldConfig;
    component.form = fb.toFormGroup([]);
    component.form = fb.toExistingGroup(component.form, fb.toFormFieldObjects([fieldConfig]));
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('should check if entity already exist', () => {
    beforeEach(() => {
      component.ngAfterViewInit();
    });

    it('should checkIfAlreadyExist function is called', fakeAsync(() => {
      spyOn(component, 'checkIfAlreadyExist').and.callThrough();
      const el = fixture.nativeElement.querySelector('input');
      el.value = 'something';
      el.dispatchEvent(new Event('input'));
      tick(1000);
      expect(component.checkIfAlreadyExist).toHaveBeenCalledWith(el.value)
    }));

    it('should check if already exist with API response of type object', fakeAsync(() => {
      spyOn(component, 'checkIfAlreadyExist').and.callThrough();
      const data = { "results": [{ 'id': '1', 'name': 'something' }] } // define your rest call data
      spyOn(apiService, 'getBaseURL').and.returnValue(of(data));
      const el = fixture.nativeElement.querySelector('input');
      el.value = 'something';
      el.dispatchEvent(new Event('input'));
      tick(1000);
      expect(component.form.controls[component.fields.key].invalid).toBeTrue();
      expect(component.form.controls[component.fields.key].errors).toBeInstanceOf(Object);
    }));

    it('should check if already exist with API response of type boolean', fakeAsync(() => {
      spyOn(component, 'checkIfAlreadyExist').and.callThrough();
      const data = { "results": [] } // define your rest call data
      spyOn(apiService, 'getBaseURL').and.returnValue(of(data));
      const el = fixture.nativeElement.querySelector('input');
      el.value = 'something';
      el.dispatchEvent(new Event('input'));
      tick(1000);
      expect(component.form.controls[component.fields.key].invalid).toBeFalse();
      expect(component.form.controls[component.fields.key].errors).toBeNull();
    }));

    it('should check if exist with error in API response(special case to check in campaign create)', fakeAsync(() => {
      spyOn(component, 'checkIfAlreadyExist').and.callThrough();
      const data = { "error": "Campaign with name already exists" };
      spyOn(apiService, 'getBaseURL').and.returnValue(of(data)).and.returnValue(throwError('someError'));
      const el = fixture.nativeElement.querySelector('input');
      el.value = 'something';
      el.dispatchEvent(new Event('input'));
      tick(1000);
      expect(component.form.controls[component.fields.key].invalid).toBeTrue();
      expect(component.form.controls[component.fields.key].errors).toBeInstanceOf(Object);
    }));

    it('should check if not exist with API response of type object', fakeAsync(() => {
      spyOn(component, 'checkIfAlreadyExist').and.callThrough();
      const data = { "results": [] } // define your rest call data
      spyOn(apiService, 'getBaseURL').and.returnValue(of(data));
      const el = fixture.nativeElement.querySelector('input');
      el.value = 'something';
      el.dispatchEvent(new Event('input'));
      tick(1000);
      expect(component.form.controls[component.fields.key].invalid).toBeFalse();
      expect(component.form.controls[component.fields.key].errors).toBeNull();
    }));

    it('should checkIfAlreadyExist function is called in edit form state and check if form is enable for already saved name', fakeAsync(() => {
      component.fields.value = "DataFromApiResponse";
      component.form['isEditForm'] = true;
      spyOn(component, 'checkIfAlreadyExist').and.callThrough();
      const el = fixture.nativeElement.querySelector('input');
      el.value = 'DataFromApiResponse';
      el.dispatchEvent(new Event('input'));
      tick(1000);
      expect(component.checkIfAlreadyExist).toHaveBeenCalledWith(el.value);
      expect(component.form.controls[component.fields.key].invalid).toBeFalse();
      expect(component.form.controls[component.fields.key].errors).toBeNull();
    }));

    it('should check if already exist in editForm with API response of type object', fakeAsync(() => {
      component.fields.value = "DataFromApiResponse";
      component.form['isEditForm'] = true;
      spyOn(component, 'checkIfAlreadyExist').and.callThrough();
      const data = { "results": [{ 'id': '1', 'name': 'ChangedEditFormName' }] } // define your rest call data
      spyOn(apiService, 'getBaseURL').and.returnValue(of(data));
      const el = fixture.nativeElement.querySelector('input');
      el.value = 'ChangedEditFormName';
      el.dispatchEvent(new Event('input'));
      tick(1000);
      expect(component.form.controls[component.fields.key].invalid).toBeTrue();
      expect(component.form.controls[component.fields.key].errors).toBeInstanceOf(Object);
    }));

    it('should check if not exist in editForm with API response of type object', fakeAsync(() => {
      component.fields.value = "DataFromApiResponse";
      component.form['isEditForm'] = true;
      spyOn(component, 'checkIfAlreadyExist').and.callThrough();
      const data = { "results": [] } // define your rest call data
      spyOn(apiService, 'getBaseURL').and.returnValue(of(data));
      const el = fixture.nativeElement.querySelector('input');
      el.value = 'ChangedEditFormName';
      el.dispatchEvent(new Event('input'));
      tick(1000);
      expect(component.form.controls[component.fields.key].invalid).toBeFalse();
      expect(component.form.controls[component.fields.key].errors).toBeNull();
    }));

  });


});
