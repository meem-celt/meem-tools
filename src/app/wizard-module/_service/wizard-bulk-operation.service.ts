import { Injectable } from '@angular/core';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';

@Injectable({
  providedIn: 'root'
})
export class WizardBulkOperationService {

  constructor(private api: ApiService, private fieldCS: FieldControlService) { }

  setArrayFormGroup(name, arrayField, arrayFormField) {
    const formName = name + '_' + arrayField;
    this.api.getFormGroupConfiguration(formName).subscribe((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
          arrayFormField = this.fieldCS.toExistingFormFieldObjects(arrayFormField, result['results'][0]['fields']);
        }
    });
  }
}
